"use server";

import { flash } from "@/lib/flash";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { removeUpload, saveImage } from "@/lib/uploads";
import { getBannerById } from "@/lib/banners";
import { isBannerPosition } from "@/lib/banner-shared";
import type { ContentState } from "./content-actions";

const str = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const on = (fd: FormData, k: string) => fd.get(k) === "on";
const clampSort = (v: unknown) => Math.max(0, Math.min(9999, Math.trunc(Number(v)) || 0));
const refresh = () => { revalidatePath("/", "layout"); revalidatePath("/admin/banner"); };
const validLink = (l: string) => (l.startsWith("/") && !l.startsWith("//")) || /^https:\/\//.test(l);

/** Thêm / sửa banner. Lưu xong banner mới thì chuyển sang trang sửa; sửa thì ở lại và báo đã lưu. */
export async function saveBannerItem(_p: ContentState, fd: FormData): Promise<ContentState> {
  await requireAdmin();
  const id = parseInt(str(fd, "id", 12), 10) || 0;
  const cur = id ? getBannerById(id) : undefined;
  if (id && !cur) return { error: "Không tìm thấy banner này (có thể đã bị xóa)." };

  const position = isBannerPosition(str(fd, "position", 10)) ? str(fd, "position", 10) : "slide";
  const title = str(fd, "title", 120);
  const link = str(fd, "link", 300);
  const theme = ["navy", "orange", "slate"].includes(str(fd, "theme", 10)) ? str(fd, "theme", 10) : "navy";
  const subtitle = str(fd, "subtitle", 200);
  const cta = str(fd, "cta_label", 40) || "Xem ngay";

  const fe: Record<string, string> = {};
  if (title.length < 3) fe.title = "Vui lòng nhập tiêu đề (tối thiểu 3 ký tự). Tiêu đề dùng làm mô tả thay thế cho ảnh.";
  if (link && !validLink(link)) fe.link = "Liên kết phải bắt đầu bằng / (trang trong website) hoặc https://.";

  // Ảnh: tải ảnh mới trước, ghi cơ sở dữ liệu rồi mới xóa ảnh cũ (lỗi giữa chừng không làm mất ảnh đang dùng).
  const oldImage = cur?.image ?? "";
  let image = oldImage;
  const file = fd.get("image");
  if (file instanceof File && file.size > 0) {
    const r = await saveImage(file);
    if (r.error) fe.image = r.error; else image = r.url!;
  } else if (on(fd, "image_remove")) image = "";

  if (!fe.image) {
    if (position !== "slide" && !image) fe.image = "Banner bên phải cần có ảnh.";
    else if (position === "slide" && !image && !link) fe.link = "Slide chữ (không có ảnh) cần liên kết cho nút bấm. Hãy tải ảnh lên hoặc nhập liên kết.";
  }
  if (Object.keys(fe).length) {
    if (image !== oldImage) await removeUpload(image);
    return { error: "Vui lòng kiểm tra lại các trường báo lỗi.", fieldErrors: fe };
  }

  const active = on(fd, "active") ? 1 : 0;
  const sort = clampSort(fd.get("sort"));
  const db = getDb();
  let newId = id;
  try {
    if (cur) {
      db.prepare("UPDATE banners SET title=?, subtitle=?, cta_label=?, link=?, image=?, theme=?, sort=?, active=?, position=? WHERE id=?")
        .run(title, subtitle, cta, link, image, theme, sort, active, position, cur.id);
    } else {
      newId = Number(db.prepare("INSERT INTO banners (title, subtitle, cta_label, link, image, theme, sort, active, position) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
        .run(title, subtitle, cta, link, image, theme, sort, active, position).lastInsertRowid);
    }
  } catch {
    if (image !== oldImage) await removeUpload(image);
    return { error: "Không lưu được banner. Vui lòng thử lại." };
  }
  if (oldImage && image !== oldImage) await removeUpload(oldImage);
  refresh();
  if (!cur) { await flash("success", "Đã thêm banner."); redirect(`/admin/banner/${newId}?saved=1`); }
  return { ok: true, message: "Đã lưu banner." };
}

export async function setBannerActive(id: number, active: boolean): Promise<{ ok: boolean }> {
  await requireAdmin();
  const r = getDb().prepare("UPDATE banners SET active = ? WHERE id = ?").run(active ? 1 : 0, Math.trunc(Number(id)));
  refresh();
  await flash(r.changes ? "success" : "error", r.changes ? (active ? "Đã bật hiển thị banner." : "Đã ẩn banner.") : "Không tìm thấy banner.");
  return { ok: r.changes > 0 };
}

export async function setBannerSort(id: number, sort: number): Promise<{ ok: boolean }> {
  await requireAdmin();
  const r = getDb().prepare("UPDATE banners SET sort = ? WHERE id = ?").run(clampSort(sort), Math.trunc(Number(id)));
  refresh();
  await flash(r.changes ? "success" : "error", r.changes ? "Đã cập nhật thứ tự banner." : "Không tìm thấy banner.");
  return { ok: r.changes > 0 };
}

/** Xóa một hoặc nhiều banner (trường `id` lặp lại) cùng ảnh đi kèm. */
export async function deleteBanners(fd: FormData): Promise<void> {
  await requireAdmin();
  const ids = [...new Set(fd.getAll("id").map((v) => parseInt(String(v), 10)).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 200);
  let deleted = 0;
  for (const id of ids) {
    const b = getBannerById(id);
    if (!b) continue;
    getDb().prepare("DELETE FROM banners WHERE id = ?").run(id);
    if (b.image) await removeUpload(b.image);
    deleted++;
  }
  refresh();
  if (deleted > 0) await flash("success", `Đã xóa ${deleted} banner.`);
  else await flash("error", "Không có banner nào được xóa.");
  redirect(`/admin/banner?deleted=${deleted}`);
}
