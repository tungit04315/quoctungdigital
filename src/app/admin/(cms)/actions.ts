"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { rateLimit, requireAdmin } from "@/lib/auth";
import { CMS_TAG, listRows } from "@/lib/cms/content";
import { defaultRows } from "@/lib/cms/defaults";
import { changePassword, db, firebaseEnabled } from "@/lib/cms/firebase";
import { releaseImage, saveImage } from "@/lib/cms/media";
import { BLOCKS, COLLECTIONS, FIXED_BLOCKS, SETTING_GROUPS, type Field } from "@/lib/cms/schema";
import { logAccess } from "@/lib/cms/stats";
import { flash } from "@/lib/flash";
import { sanitizeHtml } from "@/lib/html";

export interface CmsState { ok?: boolean; error?: string; message?: string; fieldErrors?: Record<string, string> }

async function guard() {
  const user = await requireAdmin();
  if (!firebaseEnabled()) throw new Error("Chưa cấu hình Firebase.");
  return user;
}

const text = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);
const cleanId = (v: string) => v.slice(0, 40).replace(/[^A-Za-z0-9-]/g, "");
const docId = (fd: FormData, k = "id") => cleanId(text(fd, k, 40));
const assertList = (slug: string) => {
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

/** Đọc các ô theo khai báo trường; trả về dữ liệu, lỗi theo từng ô và các ảnh cũ cần dọn. */
async function readFields(fd: FormData, fields: Field[], old: Record<string, unknown>) {
  const data: Record<string, string | number | boolean> = {};
  const stale: [string, string][] = [];
  const errors: Record<string, string> = {};
  // Kiểm tra ô bắt buộc trước khi tải ảnh lên, tránh để lại ảnh mồ côi.
  for (const f of fields) if (f.required && !text(fd, f.name, 500)) errors[f.name] = `Vui lòng nhập “${f.label}”.`;
  if (Object.keys(errors).length) return { data, stale, errors };
  for (const f of fields) {
    if (f.type === "bool") data[f.name] = fd.get(f.name) === "on";
    else if (f.type === "number") data[f.name] = Math.max(0, Math.min(99999, parseInt(text(fd, f.name, 8), 10) || 0));
    else if (f.type === "rich") {
      const raw = String(fd.get(f.name) ?? "");
      if (raw.length > 100_000) errors[f.name] = "Nội dung quá dài.";
      else data[f.name] = sanitizeHtml(raw);
    } else if (f.type === "image") {
      const file = fileOf(fd, f.name);
      const remove = fd.get(`${f.name}_remove`) === "on";
      if (!file && !remove) continue;
      const up = file ? await saveImage(file) : { url: "", publicId: "" };
      data[f.name] = up.url;
      data[`${f.name}PublicId`] = up.publicId;
      if (old[`${f.name}PublicId`]) stale.push([String(old[`${f.name}PublicId`]), String(old[f.name])]);
    } else {
      data[f.name] = text(fd, f.name, f.type === "textarea" ? 20000 : f.type === "lines" ? 3000 : 500);
    }
  }
  return { data, stale, errors };
}

export async function saveRecord(_prev: CmsState, fd: FormData): Promise<CmsState> {
  await guard();
  const slug = assertList(text(fd, "list", 40));
  const id = docId(fd);
  try {
    const ref = id ? db().collection(slug).doc(id) : db().collection(slug).doc();
    const old = id ? (await ref.get()).data() : undefined;
    if (id && !old) return { error: "Mục này không còn tồn tại." };
    const { data, stale, errors } = await readFields(fd, COLLECTIONS[slug].fields, old ?? {});
    if (Object.keys(errors).length) return { error: "Vui lòng kiểm tra lại các ô được đánh dấu.", fieldErrors: errors };
    if (data.parent === ref.id) data.parent = "";
    await ref.set(data, { merge: true });
    await markManaged(slug);
    for (const [pid, url] of stale) await releaseImage(pid, url);
  } catch (e) {
    return failed(e);
  }
  refresh();
  await flash("success", "Đã lưu.");
  redirect(`/admin/${slug}`);
}

/** Xoá một hoặc nhiều mục. */
export async function deleteRecords(fd: FormData): Promise<void> {
  await guard();
  const slug = assertList(text(fd, "list", 40));
  const ids = fd.getAll("id").map((v) => cleanId(String(v))).filter(Boolean).slice(0, 200);
  if (!ids.length) return;
  for (const id of ids) {
    const ref = db().collection(slug).doc(id);
    const old = (await ref.get()).data();
    await ref.delete();
    if (old?.imagePublicId) await releaseImage(old.imagePublicId, old.image);
  }
  await markManaged(slug);
  refresh();
  await flash("success", ids.length > 1 ? `Đã xoá ${ids.length} mục.` : "Đã xoá.");
}

export async function setRecordActive(slug: string, id: string, active: boolean): Promise<{ ok: boolean }> {
  await guard();
  await db().collection(assertList(slug)).doc(cleanId(id)).update({ active: active === true });
  await markManaged(slug);
  refresh();
  return { ok: true };
}

export async function setRecordSort(slug: string, id: string, value: number): Promise<void> {
  await guard();
  await db().collection(assertList(slug)).doc(cleanId(id)).update({ sort: Math.max(0, Math.min(99999, Math.trunc(value) || 0)) });
  await markManaged(slug);
  refresh();
}

/** Sao chép thành bản đang ẩn để sửa tiếp. */
export async function copyRecord(fd: FormData): Promise<void> {
  await guard();
  const slug = assertList(text(fd, "list", 40));
  const src = (await db().collection(slug).doc(docId(fd)).get()).data();
  if (!src) return;
  const col = COLLECTIONS[slug];
  const ref = db().collection(slug).doc();
  await ref.set({ ...src, [col.title]: `${src[col.title]} (bản sao)`, active: false });
  await markManaged(slug);
  refresh();
  await flash("success", "Đã sao chép. Bản sao đang ẩn.");
  redirect(`/admin/${slug}/${ref.id}`);
}

// Danh sách phải nhập kèm nhau vì tham chiếu lẫn nhau.
const PAIRS: Record<string, string[]> = {
  packages: ["packageGroups", "packages"], packageGroups: ["packageGroups", "packages"],
  posts: ["newsCategories", "posts"], newsCategories: ["newsCategories", "posts"],
};

export async function importDefaults(fd: FormData): Promise<void> {
  await guard();
  const slug = assertList(text(fd, "list", 40));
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

/** Lưu phần sửa chữ / ảnh của một khối: chỉ giữ những gì khác bản gốc. */
export async function saveBlock(_prev: CmsState, fd: FormData): Promise<CmsState> {
  await guard();
  const name = text(fd, "block", 40);
  if (!Object.hasOwn(BLOCKS, name)) return { error: "Khối không hợp lệ." };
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
        if (file) prev.set(original, (await saveImage(file)).url);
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

const LINKS = ["zalo", "facebook", "messenger", "tiktok", "youtube", "video", "popupLink"];

export async function saveSettings(_prev: CmsState, fd: FormData): Promise<CmsState> {
  await guard();
  const group = text(fd, "group", 30);
  if (!Object.hasOwn(SETTING_GROUPS, group)) return { error: "Nhóm cấu hình không hợp lệ." };
  try {
    const ref = db().collection("config").doc("settings");
    const fields = SETTING_GROUPS[group].fields;
    const bad = Object.fromEntries(fields.filter((f) => LINKS.includes(f.name) && text(fd, f.name, 500) && !/^https:\/\//i.test(text(fd, f.name, 500)))
      .map((f) => [f.name, "Liên kết phải bắt đầu bằng https://"]));
    if (Object.keys(bad).length) return { error: "Vui lòng kiểm tra lại liên kết.", fieldErrors: bad };
    const { data, stale } = await readFields(fd, fields, (await ref.get()).data() ?? {});
    await ref.set(data, { merge: true });
    for (const [pid, url] of stale) await releaseImage(pid, url);
  } catch (e) {
    return failed(e);
  }
  refresh();
  await flash("success", "Đã lưu cấu hình.");
  return { ok: true };
}

export async function clearCache(): Promise<void> {
  await guard();
  refresh();
  revalidatePath("/", "layout");
  await flash("success", "Đã xoá cache. Website sẽ đọc lại dữ liệu mới nhất.");
}

export async function updateProfile(_prev: CmsState, fd: FormData): Promise<CmsState> {
  await guard();
  const name = text(fd, "name", 80);
  const phone = text(fd, "phone", 20);
  if (!name) return { fieldErrors: { name: "Vui lòng nhập tên hiển thị." } };
  if (phone && !/^[\d\s.+-]{8,}$/.test(phone)) return { fieldErrors: { phone: "Số điện thoại không hợp lệ." } };
  try {
    const ref = db().collection("config").doc("profile");
    const old = (await ref.get()).data() ?? {};
    const { data, stale } = await readFields(fd, [{ name: "avatar", label: "Ảnh", type: "image" }], old);
    await ref.set({ ...data, name, phone, address: text(fd, "address", 250) }, { merge: true });
    for (const [pid, url] of stale) await releaseImage(pid, url);
  } catch (e) {
    return failed(e);
  }
  refresh();
  await flash("success", "Đã cập nhật tài khoản.");
  return { ok: true };
}

export async function updatePassword(_prev: CmsState, fd: FormData): Promise<CmsState> {
  const user = await guard();
  const current = String(fd.get("current") ?? "").slice(0, 100);
  const next = String(fd.get("next") ?? "").slice(0, 100);
  if (next.length < 8) return { fieldErrors: { next: "Mật khẩu mới tối thiểu 8 ký tự." } };
  if (next !== String(fd.get("confirm") ?? "")) return { fieldErrors: { confirm: "Hai mật khẩu không khớp." } };
  if (!rateLimit(`pw:${user.email}`, 5, 600_000)) return { error: "Bạn thử quá nhiều lần. Vui lòng đợi vài phút." };
  const result = await changePassword(user.email, current, next).catch(() => "loi" as const);
  if (result === "sai") return { fieldErrors: { current: "Mật khẩu hiện tại không đúng." } };
  if (result === "loi") return { error: "Không đổi được mật khẩu. Vui lòng thử lại." };
  await logAccess("password_changed", user.email);
  return { ok: true, message: "Đã đổi mật khẩu." };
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
  await flash("success", "Đã xoá.");
}
