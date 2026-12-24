"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { deleteImage, uploadImage } from "@/lib/cms/cloudinary";
import { DEFAULT_SERVICES } from "@/lib/cms/default-services";
import { db, firebaseEnabled } from "@/lib/cms/firebase";
import { SERVICES_TAG } from "@/lib/cms/services";
import { flash } from "@/lib/flash";

export interface CmsState { ok?: boolean; error?: string }

async function guard() {
  await requireAdmin();
  if (!firebaseEnabled()) throw new Error("Chưa cấu hình Firebase.");
}

const text = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);
// Mã tài liệu Firestore do hệ thống sinh ra: chỉ chữ và số.
const docId = (fd: FormData) => text(fd, "id", 40).replace(/[^A-Za-z0-9]/g, "");

function refresh() {
  updateTag(SERVICES_TAG);
  revalidatePath("/admin/dich-vu");
}

export async function saveService(_prev: CmsState, fd: FormData): Promise<CmsState> {
  await guard();
  const id = docId(fd);
  const title = text(fd, "title", 200), desc = text(fd, "desc", 600);
  const sort = Math.max(0, Math.min(9999, parseInt(text(fd, "sort", 6), 10) || 0));
  if (!title || !desc) return { error: "Vui lòng nhập tên và mô tả dịch vụ." };

  try {
    const ref = id ? db().collection("services").doc(id) : db().collection("services").doc();
    const old = id ? (await ref.get()).data() : undefined;
    if (id && !old) return { error: "Dịch vụ không còn tồn tại." };

    const data: Record<string, unknown> = { title, desc, sort, active: fd.get("active") === "on" };
    const file = fd.get("image");
    if (file instanceof File && file.size) {
      const up = await uploadImage(file);
      data.image = up.url;
      data.imagePublicId = up.publicId;
    } else if (!id) {
      data.image = "";
      data.imagePublicId = "";
    }
    await ref.set(data, { merge: true });
    if (data.imagePublicId && old?.imagePublicId) await deleteImage(old.imagePublicId);
  } catch (e) {
    console.error(e);
    return { error: e instanceof Error ? e.message : "Không lưu được. Vui lòng thử lại." };
  }
  refresh();
  await flash("success", "Đã lưu dịch vụ.");
  redirect("/admin/dich-vu");
}

export async function deleteService(fd: FormData): Promise<void> {
  await guard();
  const id = docId(fd);
  if (!id) return;
  const ref = db().collection("services").doc(id);
  const old = (await ref.get()).data();
  await ref.delete();
  if (old?.imagePublicId) await deleteImage(old.imagePublicId);
  refresh();
  await flash("success", "Đã xoá dịch vụ.");
}

export async function importDefaultServices(): Promise<void> {
  await guard();
  const col = db().collection("services");
  if (!(await col.limit(1).get()).empty) return;
  const batch = db().batch();
  DEFAULT_SERVICES.forEach((s, i) => batch.set(col.doc(), { ...s, imagePublicId: "", sort: i + 1, active: true }));
  await batch.commit();
  refresh();
  await flash("success", "Đã nhập dịch vụ mẫu.");
}

export async function setLeadStatus(fd: FormData): Promise<void> {
  await guard();
  const id = docId(fd);
  if (id) await db().collection("contacts").doc(id).update({ status: text(fd, "status", 8) === "done" ? "done" : "new" });
  revalidatePath("/admin/yeu-cau");
}

export async function deleteLead(fd: FormData): Promise<void> {
  await guard();
  const id = docId(fd);
  if (id) await db().collection("contacts").doc(id).delete();
  revalidatePath("/admin/yeu-cau");
}
