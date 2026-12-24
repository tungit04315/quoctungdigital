"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { deleteImage, uploadImage } from "@/lib/cms/cloudinary";
import { CMS_TAG, listRows } from "@/lib/cms/content";
import { defaultRows } from "@/lib/cms/defaults";
import { db, firebaseEnabled } from "@/lib/cms/firebase";
import { BLOCKS, COLLECTIONS, FIXED_BLOCKS, SETTINGS, type Field } from "@/lib/cms/schema";
import { flash } from "@/lib/flash";

export interface CmsState { ok?: boolean; error?: string }

async function guard() {
  await requireAdmin();
  if (!firebaseEnabled()) throw new Error("Chưa cấu hình Firebase.");
}

const text = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);
// Mã tài liệu chỉ gồm chữ, số, gạch nối.
const docId = (fd: FormData, k = "id") => text(fd, k, 40).replace(/[^A-Za-z0-9-]/g, "");
const listName = (fd: FormData) => {
  const slug = text(fd, "list", 40);
  if (!Object.hasOwn(COLLECTIONS, slug)) throw new Error("Danh sách không hợp lệ.");
  return slug;
};
const failed = (e: unknown): CmsState => {
  console.error(e);
  return { error: e instanceof Error ? e.message : "Không lưu được. Vui lòng thử lại." };
};
/** Làm mới website ngay sau khi sửa. */
function refresh() {
  updateTag(CMS_TAG);
  revalidatePath("/admin", "layout");
}
const markManaged = (slug: string) => db().collection("config").doc("managed").set({ [slug]: true }, { merge: true });
const fileOf = (fd: FormData, k: string) => { const f = fd.get(k); return f instanceof File && f.size ? f : null; };

/** Đọc các ô theo khai báo trường; trả về dữ liệu cùng các ảnh cũ cần xoá sau khi lưu. */
async function readFields(fd: FormData, fields: Field[], old: Record<string, unknown>) {
  const data: Record<string, string | number | boolean> = {};
  const stale: string[] = [];
  for (const f of fields) {
    if (f.type === "bool") data[f.name] = fd.get(f.name) === "on";
    else if (f.type === "number") data[f.name] = Math.max(0, Math.min(99999, parseInt(text(fd, f.name, 8), 10) || 0));
    else if (f.type === "image") {
      const file = fileOf(fd, f.name);
      const remove = fd.get(`${f.name}__remove`) === "on";
      if (!file && !remove) continue;
      const up = file ? await uploadImage(file) : { url: "", publicId: "" };
      data[f.name] = up.url;
      data[`${f.name}PublicId`] = up.publicId;
      if (old[`${f.name}PublicId`]) stale.push(String(old[`${f.name}PublicId`]));
    } else {
      data[f.name] = text(fd, f.name, f.type === "textarea" ? 20000 : f.type === "lines" ? 3000 : 500);
      if (f.required && !data[f.name]) throw new Error(`Vui lòng nhập “${f.label}”.`);
    }
  }
  return { data, stale };
}

export async function saveRecord(_prev: CmsState, fd: FormData): Promise<CmsState> {
  await guard();
  const slug = listName(fd);
  const id = docId(fd);
  try {
    const ref = id ? db().collection(slug).doc(id) : db().collection(slug).doc();
    const old = id ? (await ref.get()).data() : undefined;
    if (id && !old) return { error: "Mục này không còn tồn tại." };
    const { data, stale } = await readFields(fd, COLLECTIONS[slug].fields, old ?? {});
    if (data.parent === ref.id) data.parent = "";
    await ref.set(data, { merge: true });
    await markManaged(slug);
    for (const s of stale) await deleteImage(s);
  } catch (e) {
    return failed(e);
  }
  refresh();
  await flash("success", "Đã lưu.");
  redirect(`/admin/${slug}`);
}

export async function deleteRecord(fd: FormData): Promise<void> {
  await guard();
  const slug = listName(fd);
  const id = docId(fd);
  if (!id) return;
  const ref = db().collection(slug).doc(id);
  const old = (await ref.get()).data();
  await ref.delete();
  await markManaged(slug);
  if (old?.imagePublicId) await deleteImage(old.imagePublicId);
  refresh();
  await flash("success", "Đã xoá.");
}

// Danh sách phải nhập kèm nhau vì tham chiếu lẫn nhau.
const PAIRS: Record<string, string[]> = {
  packages: ["packageGroups", "packages"], packageGroups: ["packageGroups", "packages"],
  posts: ["newsCategories", "posts"], newsCategories: ["newsCategories", "posts"],
};

export async function importDefaults(fd: FormData): Promise<void> {
  await guard();
  const slug = listName(fd);
  const batch = db().batch();
  for (const s of PAIRS[slug] ?? [slug]) {
    if ((await listRows(s)).length) continue;
    for (const { id, ...row } of defaultRows(s)) batch.set(db().collection(s).doc(id), row);
    batch.set(db().collection("config").doc("managed"), { [s]: true }, { merge: true });
  }
  await batch.commit();
  refresh();
  await flash("success", "Đã nhập nội dung đang có trên website.");
}

const blockName = (fd: FormData) => {
  const name = text(fd, "block", 40);
  if (!Object.hasOwn(BLOCKS, name)) throw new Error("Khối không hợp lệ.");
  return name;
};

/** Lưu phần sửa chữ / ảnh của một khối: chỉ giữ những gì khác bản gốc. */
export async function saveBlock(_prev: CmsState, fd: FormData): Promise<CmsState> {
  await guard();
  const name = blockName(fd);
  try {
    const ref = db().collection("blocks").doc(name);
    const old = (await ref.get()).data();
    const prev = new Map<string, string>(old?.json ? JSON.parse(old.json) : []);
    const count = Math.min(1000, Number(text(fd, "count", 5)) || 0);
    for (let i = 0; i < count; i++) {
      const original = String(fd.get(`o${i}`) ?? "");
      if (!original) continue;
      if (fd.get(`k${i}`) === "image") {
        const file = fileOf(fd, `v${i}`);
        if (file) prev.set(original, (await uploadImage(file)).url);
        else if (fd.get(`r${i}`) === "on") prev.delete(original);
      } else {
        const value = text(fd, `v${i}`, 2000);
        if (value && value !== original) prev.set(original, value);
        else prev.delete(original);
      }
    }
    await ref.set({ json: JSON.stringify([...prev]) }, { merge: true });
  } catch (e) {
    return failed(e);
  }
  refresh();
  await flash("success", "Đã lưu khối.");
  redirect(`/admin/khoi/${name}`);
}

export async function setBlockLayout(fd: FormData): Promise<void> {
  await guard();
  const names = Object.keys(BLOCKS).filter((n) => !FIXED_BLOCKS.includes(n));
  const batch = db().batch();
  for (const n of names) {
    batch.set(db().collection("blocks").doc(n), {
      order: Math.max(0, Math.min(9999, parseInt(text(fd, `order_${n}`, 5), 10) || 0)),
      hidden: fd.get(`show_${n}`) !== "on",
    }, { merge: true });
  }
  await batch.commit();
  refresh();
  await flash("success", "Đã lưu thứ tự và ẩn/hiện.");
}

export async function saveSettings(_prev: CmsState, fd: FormData): Promise<CmsState> {
  await guard();
  try {
    const ref = db().collection("config").doc("settings");
    const { data, stale } = await readFields(fd, SETTINGS, (await ref.get()).data() ?? {});
    for (const k of ["zalo", "facebook", "messenger", "tiktok", "youtube", "video"]) {
      if (data[k] && !/^https:\/\//i.test(String(data[k]))) return { error: "Các liên kết phải bắt đầu bằng https://" };
    }
    await ref.set(data, { merge: true });
    for (const s of stale) await deleteImage(s);
  } catch (e) {
    return failed(e);
  }
  refresh();
  await flash("success", "Đã lưu cấu hình.");
  redirect("/admin/cau-hinh");
}

export async function setLeadStatus(fd: FormData): Promise<void> {
  await guard();
  const id = docId(fd);
  if (id) await db().collection("contacts").doc(id).update({ status: text(fd, "status", 8) === "done" ? "done" : "new" });
  revalidatePath("/admin", "layout");
}

export async function deleteLead(fd: FormData): Promise<void> {
  await guard();
  const id = docId(fd);
  if (id) await db().collection("contacts").doc(id).delete();
  revalidatePath("/admin", "layout");
}
