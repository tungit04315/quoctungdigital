"use server";

import { flash } from "@/lib/flash";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { getDb, UPLOAD_DIR } from "@/lib/db";
import { sanitizeHtml } from "@/lib/html";
import { recordMedia } from "@/lib/media";
import { removeUpload, saveImage } from "@/lib/uploads";
import { getPageFull } from "@/lib/pages";
import { autoSchema, deleteSeo, getSeo, parseSeoForm, renameSeoKey, saveSeo } from "@/lib/seo";
import { LOCKED_PAGE_SLUG, SLUG_RE, getSystemRoute, slugifyVi, stripHtml, type SeoScope } from "@/lib/seo-shared";

export interface ContentState {
  ok?: boolean; error?: string; message?: string; fieldErrors?: Record<string, string>;
  /** Schema JSON vừa được tạo tự động (để biểu mẫu hiển thị ngay). `v` đổi mỗi lần để biểu mẫu nhận biết kết quả mới. */
  schema?: { text: string; v: number };
}

const str = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const has = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "1" || fd.get(k) === "true";
const refresh = () => revalidatePath("/", "layout");

/** Sao chép tệp ảnh đã tải lên sang tên mới (để bản sao trang không dùng chung tệp với bản gốc). */
async function cloneUpload(url: string): Promise<string> {
  const m = /^\/uploads\/[a-f0-9]{24}\.(jpg|png|webp|gif|avif)$/.exec(url);
  if (!m) return url.startsWith("http") ? url : "";
  try {
    const name = `${crypto.randomBytes(12).toString("hex")}.${m[1]}`;
    await fs.copyFile(path.join(UPLOAD_DIR, path.basename(url)), path.join(UPLOAD_DIR, name));
    try { const st = await fs.stat(path.join(UPLOAD_DIR, name)); recordMedia(name, path.basename(url), st.size); } catch { /* bỏ qua */ }
    return `/uploads/${name}`;
  } catch { return ""; }
}

/* ---------------- Trang nội dung ---------------- */

export async function savePageContent(_p: ContentState, fd: FormData): Promise<ContentState> {
  await requireAdmin();
  const db = getDb();
  const orig = str(fd, "orig_slug", 100);
  const cur = orig ? getPageFull(orig) : undefined;
  if (orig && !cur) return { error: "Không tìm thấy trang này (có thể đã bị xóa)." };
  const locked = orig === LOCKED_PAGE_SLUG;

  const title = str(fd, "title", 150);
  const description = str(fd, "description", 500);
  const html = sanitizeHtml(String(fd.get("content") ?? "").slice(0, 150_000));
  const sort = Math.max(0, Math.min(9999, parseInt(String(fd.get("sort") ?? "0"), 10) || 0));
  const active = locked ? true : has(fd, "active");
  let slug = locked ? LOCKED_PAGE_SLUG : str(fd, "slug", 80).toLowerCase();

  const fe: Record<string, string> = {};
  if (!title) fe.title = "Vui lòng nhập tiêu đề.";
  if (!slug) slug = slugifyVi(title);
  if (!locked) {
    if (slug === "moi") fe.slug = "Đường dẫn “moi” được hệ thống giữ riêng, hãy chọn đường dẫn khác.";
    else if (!slug) fe.slug = "Không tạo được đường dẫn từ tiêu đề, hãy nhập đường dẫn.";
    else if (!SLUG_RE.test(slug)) fe.slug = "Đường dẫn chỉ gồm chữ thường không dấu, số và dấu gạch ngang.";
    else if (db.prepare("SELECT 1 FROM pages WHERE slug = ? AND slug <> ?").get(slug, orig)) fe.slug = "Đường dẫn đã tồn tại, vui lòng không nhập trùng.";
  }
  if (!/<img\b/i.test(html) && stripHtml(html).length < 10) fe.content = "Nội dung cần ít nhất 10 ký tự (hoặc có hình ảnh).";
  const { seo, fieldErrors } = parseSeoForm(fd);
  Object.assign(fe, fieldErrors);
  if (Object.keys(fe).length) return { error: "Vui lòng kiểm tra lại các trường báo lỗi.", fieldErrors: fe };

  // Ảnh đại diện: tải ảnh mới trước, ghi DB, rồi mới xóa ảnh cũ (lỗi giữa chừng không làm mất ảnh đang dùng).
  const oldImage = cur?.image ?? "";
  let image = oldImage;
  const file = fd.get("image");
  if (file instanceof File && file.size > 0) {
    const r = await saveImage(file);
    if (r.error) return { error: "Không tải được ảnh đại diện.", fieldErrors: { image: r.error } };
    image = r.url!;
  } else if (has(fd, "image_remove")) image = "";

  const write = db.transaction(() => {
    if (cur) {
      db.prepare("UPDATE pages SET slug = ?, title = ?, description = ?, content = ?, image = ?, active = ?, sort = ?, updated_at = datetime('now') WHERE slug = ?")
        .run(slug, title, description, html, image, active ? 1 : 0, sort, cur.slug);
      if (slug !== cur.slug) renameSeoKey("page", cur.slug, slug);
    } else {
      db.prepare("INSERT INTO pages (slug, title, description, content, image, active, sort, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))")
        .run(slug, title, description, html, image, active ? 1 : 0, sort);
    }
  });
  try { write(); } catch {
    if (image !== oldImage) await removeUpload(image);
    return { error: "Không lưu được nội dung. Vui lòng thử lại." };
  }
  if (image !== oldImage && oldImage) await removeUpload(oldImage);

  const auto = has(fd, "schema_auto");
  if (auto) { const a = autoSchema("page", slug); seo.schema_json = a ? JSON.stringify(a, null, 2) : ""; }
  saveSeo("page", slug, seo);
  refresh();

  if (!cur || slug !== cur.slug) { await flash("success", "Đã lưu nội dung."); redirect(`/admin/noi-dung/${slug}?saved=1`); }
  return { ok: true, message: auto ? "Đã lưu nội dung và tạo schema tự động." : "Đã lưu nội dung.", schema: auto ? { text: seo.schema_json, v: Date.now() } : undefined };
}

export async function setPageActive(slug: string, active: boolean): Promise<{ ok: boolean }> {
  await requireAdmin();
  if (slug === LOCKED_PAGE_SLUG) { await flash("error", "Trang này là trang hệ thống nên không thể ẩn."); return { ok: false }; }
  const r = getDb().prepare("UPDATE pages SET active = ?, updated_at = datetime('now') WHERE slug = ?").run(active ? 1 : 0, slug);
  refresh();
  await flash(r.changes ? "success" : "error", r.changes ? (active ? "Đã bật hiển thị trang." : "Đã ẩn trang.") : "Không tìm thấy trang.");
  return { ok: r.changes > 0 };
}

export async function setPageSort(slug: string, sort: number): Promise<{ ok: boolean }> {
  await requireAdmin();
  const n = Math.max(0, Math.min(9999, Math.trunc(Number(sort)) || 0));
  const r = getDb().prepare("UPDATE pages SET sort = ? WHERE slug = ?").run(n, slug);
  refresh();
  await flash(r.changes ? "success" : "error", r.changes ? "Đã cập nhật thứ tự trang." : "Không tìm thấy trang.");
  return { ok: r.changes > 0 };
}

export async function copyPage(fd: FormData): Promise<void> {
  await requireAdmin();
  const src = getPageFull(str(fd, "slug", 100));
  if (!src) { await flash("error", "Không tìm thấy trang cần sao chép."); redirect("/admin/noi-dung"); }
  const db = getDb();
  let slug = `${src.slug}-copy`;
  for (let i = 2; db.prepare("SELECT 1 FROM pages WHERE slug = ?").get(slug); i++) slug = `${src.slug}-copy-${i}`;
  const image = src.image ? await cloneUpload(src.image) : "";
  // Bản sao ở trạng thái ẩn để quản trị chỉnh lại đường dẫn / tiêu đề trước khi công bố.
  db.prepare("INSERT INTO pages (slug, title, description, content, image, active, sort, updated_at) VALUES (?, ?, ?, ?, ?, 0, ?, datetime('now'))")
    .run(slug, `${src.title} (bản sao)`.slice(0, 150), src.description, src.content, image, src.sort);
  const seo = getSeo("page", src.slug);
  // Schema đã lưu trỏ về URL của bản gốc nên không sao chép (sẽ tự tạo lại theo trang mới).
  if (seo) saveSeo("page", slug, { ...seo, schema_json: "" });
  refresh();
  await flash("success", "Đã sao chép trang. Bản sao đang ẩn để bạn chỉnh lại trước khi công bố.");
  redirect(`/admin/noi-dung/${slug}?saved=1`);
}

export async function deletePages(fd: FormData): Promise<void> {
  await requireAdmin();
  const slugs = [...new Set(fd.getAll("slug").map((v) => String(v)))].slice(0, 200);
  let deleted = 0; let skipped = 0;
  for (const slug of slugs) {
    const p = getPageFull(slug);
    if (!p) continue;
    if (slug === LOCKED_PAGE_SLUG) { skipped++; continue; }
    getDb().prepare("DELETE FROM pages WHERE slug = ?").run(slug);
    deleteSeo("page", slug);
    if (p.image) await removeUpload(p.image);
    deleted++;
  }
  refresh();
  if (deleted > 0) await flash("success", `Đã xóa ${deleted} trang.`);
  if (skipped > 0) await flash("warning", "Trang hệ thống không thể xóa nên đã được giữ lại.");
  if (!deleted && !skipped) await flash("error", "Không có trang nào được xóa.");
  redirect(`/admin/noi-dung?deleted=${deleted}${skipped ? "&skipped=1" : ""}`);
}

/* ---------------- SEO cho trang hệ thống / danh mục / sản phẩm ---------------- */

export async function saveSeoMeta(_p: ContentState, fd: FormData): Promise<ContentState> {
  await requireAdmin();
  const scope = str(fd, "scope", 20);
  const key = str(fd, "key", 80);
  const db = getDb();
  let exists = false;
  if (scope === "route") exists = !!getSystemRoute(key);
  else if (scope === "category") exists = !!db.prepare("SELECT 1 FROM categories WHERE id = ?").get(Number(key));
  else if (scope === "product") exists = !!db.prepare("SELECT 1 FROM products WHERE id = ?").get(Number(key));
  if (!exists) return { error: "Không tìm thấy trang cần cấu hình SEO." };
  const sc = scope as Exclude<SeoScope, "page">;

  const { seo, fieldErrors } = parseSeoForm(fd);
  if (Object.keys(fieldErrors).length) return { error: "Vui lòng kiểm tra lại các trường báo lỗi.", fieldErrors };
  const auto = has(fd, "schema_auto");
  if (auto) { const a = autoSchema(sc, key); seo.schema_json = a ? JSON.stringify(a, null, 2) : ""; }
  saveSeo(sc, key, seo);
  refresh();
  return { ok: true, message: auto ? "Đã lưu SEO và tạo schema tự động." : "Đã lưu cấu hình SEO.", schema: auto ? { text: seo.schema_json, v: Date.now() } : undefined };
}
