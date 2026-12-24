"use server";

import { flash } from "@/lib/flash";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/db";
import { firebaseEnabled, verifyAdminPassword } from "@/lib/cms/firebase";
import { clientKey, createSession, destroySession, getCurrentUser, logAccess, rateLimit, requireAdmin } from "@/lib/auth";
import { isValidVnPhone, normalizePhone } from "@/lib/format";
import { removeUpload, saveImage } from "@/lib/uploads";
import { ORDER_STATUSES } from "@/lib/config";
import { restockOrder } from "@/lib/orders";
import { slugify } from "@/lib/seed";
import { sanitizeHtml } from "@/lib/html";

export interface AdminState { ok?: boolean; error?: string; message?: string; fieldErrors?: Record<string, string> }

const str = (fd: FormData, k: string, max = 5000) => String(fd.get(k) ?? "").trim().slice(0, max);
const money = (v: FormDataEntryValue | null) => {
  const n = parseInt(String(v ?? "").replace(/\D/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
};
const flag = (fd: FormData, k: string) => (fd.get(k) ? 1 : 0);
const refresh = () => { revalidatePath("/", "layout"); };

function uniqueSlug(table: "products" | "categories" | "brands", base: string, ignoreId?: number): string {
  const db = getDb();
  const root = slugify(base) || "muc";
  let slug = root;
  for (let i = 2; ; i++) {
    const row = db.prepare(`SELECT id FROM ${table} WHERE slug = ?`).get(slug) as { id: number } | undefined;
    if (!row || row.id === ignoreId) return slug;
    slug = `${root}-${i}`;
  }
}

// ---------- Đơn hàng ----------
export async function updateOrderStatus(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = parseInt(str(formData, "id", 12), 10);
  const status = str(formData, "status", 20);
  const target = ORDER_STATUSES.find((s) => s.id === status);
  if (!target) { await flash("error", "Trạng thái đơn hàng không hợp lệ."); return; }
  const db = getDb();
  const res = { outcome: "ok" as "ok" | "missing" | "same" | "closed" };
  const tx = db.transaction(() => {
    const o = db.prepare("SELECT status FROM orders WHERE id = ?").get(id) as { status: string } | undefined;
    if (!o) { res.outcome = "missing"; return; }
    if (o.status === status) { res.outcome = "same"; return; }
    if (o.status === "cancelled") { res.outcome = "closed"; return; } // đơn đã hủy không mở lại để tránh sai tồn kho
    if (status === "cancelled") restockOrder(id);
    db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(status, id);
  });
  tx();
  revalidatePath("/admin", "layout");
  if (res.outcome === "ok") await flash("success", status === "cancelled" ? "Đã hủy đơn hàng và hoàn lại tồn kho." : `Đã chuyển đơn hàng sang trạng thái “${target.label}”.`);
  else if (res.outcome === "same") await flash("info", "Đơn hàng đã ở trạng thái này.");
  else if (res.outcome === "closed") await flash("error", "Đơn đã hủy nên không thể mở lại.");
  else await flash("error", "Không tìm thấy đơn hàng.");
}

// ---------- Sản phẩm ----------
export async function saveProduct(_prev: AdminState, formData: FormData): Promise<AdminState> {
  await requireAdmin();
  const db = getDb();
  const id = parseInt(str(formData, "id", 12), 10) || 0;
  const name = str(formData, "name", 160);
  const categoryId = parseInt(str(formData, "category_id", 12), 10);
  const brandId = parseInt(str(formData, "brand_id", 12), 10);
  if (name.length < 2) return { error: "Vui lòng nhập tên sản phẩm." };
  if (!db.prepare("SELECT 1 FROM categories WHERE id = ?").get(categoryId)) return { error: "Chọn danh mục." };
  if (!db.prepare("SELECT 1 FROM brands WHERE id = ?").get(brandId)) return { error: "Chọn thương hiệu." };

  // Thông số: mỗi dòng "Tên: Giá trị"
  const specs = str(formData, "specs", 4000).split("\n").map((l) => l.trim()).filter(Boolean).map((l) => {
    const i = l.indexOf(":");
    return (i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : [l, ""]) as [string, string];
  });

  const saleDate = str(formData, "sale_ends", 10);
  const saleEnds = /^\d{4}-\d{2}-\d{2}$/.test(saleDate) ? `${saleDate}T23:59:59+07:00` : null;

  // Phiên bản
  const vIds = formData.getAll("v_id").map(String);
  const vStorage = formData.getAll("v_storage").map(String);
  const vColor = formData.getAll("v_color").map(String);
  const vPrice = formData.getAll("v_price");
  const vSale = formData.getAll("v_sale");
  const vStock = formData.getAll("v_stock");
  const vDelete = new Set(formData.getAll("v_delete").map(String));
  const variants = vIds.map((vid, i) => ({
    id: parseInt(vid, 10) || 0, storage: vStorage[i].trim().slice(0, 40), color: vColor[i].trim().slice(0, 40),
    price: money(vPrice[i]), sale: money(vSale[i]), stock: money(vStock[i]), del: vDelete.has(`${i}`),
  })).filter((v) => !(v.id === 0 && v.price === 0 && !v.storage && !v.color));
  const kept = variants.filter((v) => !v.del);
  if (kept.length === 0) return { error: "Sản phẩm cần ít nhất một phiên bản có giá." };
  if (kept.some((v) => v.price <= 0)) return { error: "Giá niêm yết phải lớn hơn 0." };
  if (kept.some((v) => v.sale > 0 && v.sale >= v.price)) return { error: "Giá khuyến mãi phải thấp hơn giá niêm yết." };

  // Mã sản phẩm (tùy chọn, không trùng).
  const code = str(formData, "code", 60);
  if (code && db.prepare("SELECT 1 FROM products WHERE code = ? COLLATE NOCASE AND id != ?").get(code, id)) return { error: `Mã sản phẩm “${code}” đã được dùng cho sản phẩm khác.` };

  // Nội dung mô tả: HTML từ trình soạn thảo, lọc lại ở máy chủ (không tin dữ liệu từ trình duyệt).
  let description = sanitizeHtml(str(formData, "description", 100_000));
  if (!/<img\b/i.test(description) && description.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim() === "") description = "";
  if (description.length > 60_000) return { error: "Nội dung mô tả quá dài (tối đa khoảng 60.000 ký tự)." };

  // Ảnh: ảnh đại diện + album (thứ tự, tiêu đề). Chỉ nhận ảnh đã tải lên hoặc liên kết https.
  const IMG_OK = /^(\/uploads\/[a-f0-9]{24}\.(jpg|png|webp|gif|avif)|https:\/\/[^\s"'<>]+)$/;
  const newUploads: string[] = [];
  const fail = async (error: string): Promise<AdminState> => { for (const u of newUploads) await removeUpload(u); return { error }; };
  let avatarUrl = "";
  const avFile = formData.get("avatar_file");
  if (avFile instanceof File && avFile.size > 0) {
    const r = await saveImage(avFile);
    if (r.error || !r.url) return fail(r.error ?? "Không lưu được ảnh đại diện.");
    avatarUrl = r.url; newUploads.push(r.url);
  } else {
    const u = str(formData, "avatar_url", 600);
    if (IMG_OK.test(u)) avatarUrl = u;
  }
  const keys = formData.getAll("g_key").map(String).filter((k) => /^[a-z0-9]{1,40}$/i.test(k)).slice(0, 20);
  const items = keys.map((k, i) => {
    const f = formData.get(`g_file_${k}`);
    return { i, file: f instanceof File && f.size > 0 ? f : null, url: str(formData, `g_url_${k}`, 600), title: str(formData, `g_title_${k}`, 120), sort: parseInt(str(formData, `g_sort_${k}`, 4), 10) || 9999 };
  }).sort((x, y) => x.sort - y.sort || x.i - y.i);
  const galleryUrls: string[] = [];
  const titles: Record<string, string> = {};
  for (const it of items) {
    let url = "";
    if (it.file) {
      const r = await saveImage(it.file);
      if (r.error || !r.url) return fail(r.error ?? "Không lưu được ảnh trong album.");
      url = r.url; newUploads.push(url);
    } else if (IMG_OK.test(it.url)) url = it.url;
    if (!url || url === avatarUrl || galleryUrls.includes(url)) continue;
    galleryUrls.push(url);
    if (it.title) titles[url] = it.title;
  }
  const images = [...(avatarUrl ? [avatarUrl] : []), ...galleryUrls];
  const imageMeta = JSON.stringify({ avatar: !!avatarUrl, titles });

  const slugInput = str(formData, "slug", 160);
  const row = {
    name, category_id: categoryId, brand_id: brandId,
    short_desc: str(formData, "short_desc", 300), description, code, image_meta: imageMeta,
    specs: JSON.stringify(specs), images: JSON.stringify(images),
    condition: str(formData, "condition", 10) === "used" ? "used" : "new",
    warranty: str(formData, "warranty", 80) || "12 tháng",
    featured: flag(formData, "featured"), is_new: flag(formData, "is_new"), bestseller: flag(formData, "bestseller"), active: flag(formData, "active"),
    sale_ends_at: saleEnds,
  };

  let productId = id;
  const oldImages: string[] = id ? (() => { try { return JSON.parse((db.prepare("SELECT images FROM products WHERE id = ?").get(id) as { images: string } | undefined)?.images ?? "[]") as string[]; } catch { return []; } })() : [];
  const tx = db.transaction(() => {
    if (id) {
      const existing = db.prepare("SELECT slug FROM products WHERE id = ?").get(id) as { slug: string } | undefined;
      if (!existing) throw new Error("Sản phẩm không tồn tại.");
      const slug = slugInput && slugInput !== existing.slug ? uniqueSlug("products", slugInput, id) : existing.slug;
      db.prepare(
        `UPDATE products SET slug=@slug, name=@name, category_id=@category_id, brand_id=@brand_id, short_desc=@short_desc, description=@description, code=@code, image_meta=@image_meta,
         specs=@specs, images=@images, condition=@condition, warranty=@warranty, featured=@featured, is_new=@is_new, bestseller=@bestseller,
         active=@active, sale_ends_at=@sale_ends_at WHERE id=@id`,
      ).run({ ...row, slug, id });
    } else {
      const slug = uniqueSlug("products", slugInput || name);
      const r = db.prepare(
        `INSERT INTO products (slug, name, category_id, brand_id, short_desc, description, code, image_meta, specs, images, condition, warranty, featured, is_new, bestseller, active, sale_ends_at)
         VALUES (@slug, @name, @category_id, @brand_id, @short_desc, @description, @code, @image_meta, @specs, @images, @condition, @warranty, @featured, @is_new, @bestseller, @active, @sale_ends_at)`,
      ).run({ ...row, slug });
      productId = Number(r.lastInsertRowid);
    }
    for (const v of variants) {
      if (v.id && v.del) { db.prepare("DELETE FROM variants WHERE id = ? AND product_id = ?").run(v.id, productId); continue; }
      if (v.del) continue;
      const sale = v.sale > 0 ? v.sale : null;
      if (v.id) {
        db.prepare("UPDATE variants SET storage=?, color=?, price=?, sale_price=?, stock=? WHERE id=? AND product_id=?").run(v.storage, v.color, v.price, sale, v.stock, v.id, productId);
      } else {
        db.prepare("INSERT INTO variants (product_id, storage, color, price, sale_price, stock, sku) VALUES (?, ?, ?, ?, ?, ?, ?)")
          .run(productId, v.storage, v.color, v.price, sale, v.stock, `P${productId}-${Date.now().toString(36).toUpperCase()}`);
      }
    }
  });
  try { tx(); } catch (e) { return fail(e instanceof Error ? e.message : "Không thể lưu sản phẩm."); }
  for (const u of oldImages) if (!images.includes(u)) await removeUpload(u); // dọn ảnh đã gỡ khỏi sản phẩm
  refresh();
  await flash("success", "Đã lưu sản phẩm.");
  redirect("/admin/san-pham?saved=1");
}

export async function deleteProduct(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = parseInt(str(formData, "id", 12), 10);
  if (id) {
    const db = getDb();
    const row = db.prepare("SELECT images FROM products WHERE id = ?").get(id) as { images: string } | undefined;
    db.prepare("DELETE FROM products WHERE id = ?").run(id);
    try { for (const u of JSON.parse(row?.images ?? "[]") as string[]) await removeUpload(u); } catch { /* bỏ qua */ }
  }
  refresh();
  await flash(id ? "success" : "error", id ? "Đã xóa sản phẩm." : "Không tìm thấy sản phẩm cần xóa.");
  redirect("/admin/san-pham?deleted=1");
}

// ---------- Danh mục & thương hiệu ----------
// Danh mục 3 cấp: cấp 1 (không có cha) → cấp 2 (cha là cấp 1) → cấp 3 (cha là cấp 2).
function levelOf(id: number | null): number {
  const db = getDb();
  let level = 0;
  let cur = id;
  while (cur != null && level < 10) {
    const r = db.prepare("SELECT parent_id FROM categories WHERE id = ?").get(cur) as { parent_id: number | null } | undefined;
    if (!r) return level;
    level++;
    cur = r.parent_id;
  }
  return level;
}

export async function saveCategory(_p: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const db = getDb();
  const id = parseInt(str(fd, "id", 12), 10) || 0;
  const level = Math.min(3, Math.max(1, parseInt(str(fd, "level", 2), 10) || 1));
  const name = str(fd, "name", 80);
  if (name.length < 2) return { error: "Vui lòng nhập tên danh mục." };

  let parentId: number | null = null;
  let kind = ["phone", "tablet", "laptop", "watch", "audio", "accessory"].includes(str(fd, "kind", 12)) ? str(fd, "kind", 12) : "accessory";
  if (level > 1) {
    parentId = parseInt(str(fd, "parent_id", 12), 10) || null;
    if (!parentId || levelOf(parentId) !== level - 1) return { error: `Vui lòng chọn danh mục cấp ${level - 1} làm danh mục cha.` };
    kind = (db.prepare("SELECT kind FROM categories WHERE id = ?").get(parentId) as { kind: string }).kind; // con kế thừa loại của cha
  }
  const row = { name, description: str(fd, "description", 300), kind, sort: money(fd.get("sort")), parent_id: parentId, is_new: flag(fd, "is_new"), active: flag(fd, "active") };

  if (id) {
    const cur = db.prepare("SELECT id FROM categories WHERE id = ?").get(id);
    if (!cur) return { error: "Danh mục không tồn tại." };
    if (levelOf(id) !== level) return { error: "Cấp danh mục không khớp, vui lòng tải lại trang." };
    db.prepare("UPDATE categories SET name=@name, description=@description, kind=@kind, sort=@sort, parent_id=@parent_id, is_new=@is_new, active=@active WHERE id=@id").run({ ...row, id });
    // Đồng bộ loại (kind) cho danh mục con để bộ lọc/hình minh họa nhất quán.
    if (level === 1) db.prepare("UPDATE categories SET kind = ? WHERE parent_id = ? OR parent_id IN (SELECT id FROM categories WHERE parent_id = ?)").run(kind, id, id);
  } else {
    db.prepare("INSERT INTO categories (slug, name, description, kind, sort, parent_id, is_new, active) VALUES (@slug, @name, @description, @kind, @sort, @parent_id, @is_new, @active)")
      .run({ ...row, slug: uniqueSlug("categories", name) });
  }
  refresh();
  return { ok: true, message: "Đã lưu danh mục." };
}

export async function deleteCategory(fd: FormData): Promise<void> {
  await requireAdmin();
  const id = parseInt(str(fd, "id", 12), 10);
  const level = Math.min(3, Math.max(1, parseInt(str(fd, "level", 2), 10) || 1));
  const db = getDb();
  const products = (db.prepare("SELECT COUNT(*) AS n FROM products WHERE category_id = ?").get(id) as { n: number }).n;
  const children = (db.prepare("SELECT COUNT(*) AS n FROM categories WHERE parent_id = ?").get(id) as { n: number }).n;
  const back = `/admin/danh-muc/cap-${level}`;
  if (products > 0) { await flash("error", "Không thể xóa danh mục đang có sản phẩm. Hãy chuyển hoặc xóa các sản phẩm đó trước."); redirect(`${back}?error=inuse`); }
  if (children > 0) { await flash("error", "Không thể xóa danh mục còn danh mục con. Hãy xóa các danh mục con trước."); redirect(`${back}?error=haschildren`); }
  db.prepare("DELETE FROM categories WHERE id = ?").run(id);
  refresh();
  await flash("success", "Đã xóa danh mục.");
  redirect(back);
}

export async function saveBrand(_p: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const name = str(fd, "name", 60);
  if (name.length < 2) return { error: "Vui lòng nhập tên thương hiệu." };
  const db = getDb();
  const id = parseInt(str(fd, "id", 12), 10) || 0;
  if (id) db.prepare("UPDATE brands SET name = ? WHERE id = ?").run(name, id);
  else db.prepare("INSERT INTO brands (slug, name) VALUES (?, ?)").run(uniqueSlug("brands", name), name);
  refresh();
  return { ok: true, message: "Đã lưu thương hiệu." };
}

export async function deleteBrand(fd: FormData): Promise<void> {
  await requireAdmin();
  const id = parseInt(str(fd, "id", 12), 10);
  const n = (getDb().prepare("SELECT COUNT(*) AS n FROM products WHERE brand_id = ?").get(id) as { n: number }).n;
  if (n === 0) getDb().prepare("DELETE FROM brands WHERE id = ?").run(id);
  refresh();
  await flash(n === 0 ? "success" : "error", n === 0 ? "Đã xóa thương hiệu." : "Không thể xóa thương hiệu đang có sản phẩm. Hãy chuyển hoặc xóa các sản phẩm đó trước.");
  redirect(n === 0 ? "/admin/thuong-hieu" : "/admin/thuong-hieu?error=inuse");
}

// ---------- Mã giảm giá & banner ----------
export async function saveCoupon(_p: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const code = str(fd, "code", 30).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  const type = str(fd, "type", 10) === "percent" ? "percent" : "fixed";
  const value = money(fd.get("value"));
  if (code.length < 3) return { error: "Mã giảm giá tối thiểu 3 ký tự (chữ, số)." };
  if (value <= 0 || (type === "percent" && value > 90)) return { error: type === "percent" ? "Phần trăm giảm từ 1 đến 90." : "Số tiền giảm phải lớn hơn 0." };
  const date = (k: string, end: boolean) => { const d = str(fd, k, 10); return /^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T${end ? "23:59:59" : "00:00:00"}+07:00` : null; };
  const maxUses = money(fd.get("max_uses")) || null;
  const maxDiscount = money(fd.get("max_discount")) || null;
  try {
    getDb().prepare(
      `INSERT INTO coupons (code, type, value, min_order, max_discount, max_uses, starts_at, ends_at, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
       ON CONFLICT(code) DO UPDATE SET type=excluded.type, value=excluded.value, min_order=excluded.min_order, max_discount=excluded.max_discount,
       max_uses=excluded.max_uses, starts_at=excluded.starts_at, ends_at=excluded.ends_at, active=1`,
    ).run(code, type, value, money(fd.get("min_order")), maxDiscount, maxUses, date("starts", false), date("ends", true));
  } catch { return { error: "Không thể lưu mã giảm giá." }; }
  refresh();
  return { ok: true, message: `Đã lưu mã ${code}.` };
}

export async function toggleCoupon(fd: FormData): Promise<void> {
  await requireAdmin();
  const id = parseInt(str(fd, "id", 12), 10);
  getDb().prepare("UPDATE coupons SET active = 1 - active WHERE id = ?").run(id);
  const row = getDb().prepare("SELECT active FROM coupons WHERE id = ?").get(id) as { active: number } | undefined;
  refresh();
  revalidatePath("/admin/khuyen-mai");
  if (!row) await flash("error", "Không tìm thấy mã giảm giá.");
  else await flash("success", row.active ? "Đã bật mã giảm giá." : "Đã tắt mã giảm giá.");
}

export async function deleteCoupon(fd: FormData): Promise<void> {
  await requireAdmin();
  const r = getDb().prepare("DELETE FROM coupons WHERE id = ?").run(parseInt(str(fd, "id", 12), 10));
  refresh();
  revalidatePath("/admin/khuyen-mai");
  await flash(r.changes ? "success" : "error", r.changes ? "Đã xóa mã giảm giá." : "Không tìm thấy mã giảm giá.");
}

export async function saveBanner(_p: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const title = str(fd, "title", 120);
  const link = str(fd, "link", 200);
  if (title.length < 3) return { error: "Vui lòng nhập tiêu đề banner." };
  if (!(link.startsWith("/") && !link.startsWith("//")) && !/^https:\/\//.test(link)) return { error: "Liên kết phải bắt đầu bằng / (trang trong website) hoặc https://." };
  const theme = ["navy", "orange", "slate"].includes(str(fd, "theme", 10)) ? str(fd, "theme", 10) : "navy";
  const id = parseInt(str(fd, "id", 12), 10) || 0;
  const db = getDb();
  if (id) db.prepare("UPDATE banners SET title=?, subtitle=?, cta_label=?, link=?, theme=?, sort=?, active=? WHERE id=?").run(title, str(fd, "subtitle", 200), str(fd, "cta_label", 40) || "Xem ngay", link, theme, money(fd.get("sort")), flag(fd, "active"), id);
  else db.prepare("INSERT INTO banners (title, subtitle, cta_label, link, theme, sort, active) VALUES (?, ?, ?, ?, ?, ?, ?)").run(title, str(fd, "subtitle", 200), str(fd, "cta_label", 40) || "Xem ngay", link, theme, money(fd.get("sort")), flag(fd, "active") || 1);
  refresh();
  return { ok: true, message: "Đã lưu banner." };
}

export async function deleteBanner(fd: FormData): Promise<void> {
  await requireAdmin();
  const r = getDb().prepare("DELETE FROM banners WHERE id = ?").run(parseInt(str(fd, "id", 12), 10));
  refresh();
  revalidatePath("/admin/khuyen-mai");
  await flash(r.changes ? "success" : "error", r.changes ? "Đã xóa banner." : "Không tìm thấy banner.");
}

// ---------- Liên hệ & nội dung ----------
export async function setContactStatus(fd: FormData): Promise<void> {
  await requireAdmin();
  const status = str(fd, "status", 10) === "done" ? "done" : "new";
  const r = getDb().prepare("UPDATE contacts SET status = ? WHERE id = ?").run(status, parseInt(str(fd, "id", 12), 10));
  revalidatePath("/admin", "layout");
  if (!r.changes) await flash("error", "Không tìm thấy yêu cầu liên hệ.");
  else await flash("success", status === "done" ? "Đã đánh dấu yêu cầu này là đã xử lý." : "Đã chuyển yêu cầu về trạng thái chưa xử lý.");
}

export async function savePage(_p: AdminState, fd: FormData): Promise<AdminState> {
  await requireAdmin();
  const slug = str(fd, "slug", 80);
  const title = str(fd, "title", 120);
  const content = str(fd, "content", 20000);
  if (title.length < 3 || content.length < 10) return { error: "Tiêu đề và nội dung không được để trống." };
  const r = getDb().prepare("UPDATE pages SET title = ?, content = ?, updated_at = datetime('now') WHERE slug = ?").run(title, content, slug);
  if (r.changes === 0) return { error: "Trang không tồn tại." };
  refresh();
  return { ok: true, message: "Đã lưu nội dung." };
}

// ---------- Xác thực khu quản trị ----------
let cachedDummy: string | undefined;
const dummyHash = () => (cachedDummy ??= bcrypt.hashSync("khong-phai-mat-khau-that", 12));

function safeAdminNext(v: FormDataEntryValue | null): string {
  const s = typeof v === "string" ? v : "";
  return (s === "/admin" || s.startsWith("/admin/")) && !s.startsWith("//") && !s.includes("\\") ? s : "/admin";
}

export async function adminLogin(_prev: AdminState, fd: FormData): Promise<AdminState> {
  const email = str(fd, "email", 120).toLowerCase();
  const password = String(fd.get("password") ?? "").slice(0, 100);
  if (!email || !password) return { error: "Vui lòng nhập email và mật khẩu." };
  const key = await clientKey();
  if (!rateLimit(`admin-login:${key}`, 8, 10 * 60_000) || !rateLimit(`admin-login-email:${email}`, 6, 10 * 60_000)) {
    return { error: "Đăng nhập sai quá nhiều lần. Vui lòng thử lại sau ít phút." };
  }
  if (firebaseEnabled()) {
    if (!(await verifyAdminPassword(email, password))) return { error: "Email hoặc mật khẩu không đúng, hoặc tài khoản không có quyền quản trị." };
    await createSession(0, fd.get("remember") === "on", email);
    await flash("success", "Đăng nhập quản trị thành công.");
    const next = safeAdminNext(fd.get("next"));
    redirect(next === "/admin" ? "/admin/dich-vu" : next);
  }
  const user = getDb().prepare("SELECT id, password_hash, role FROM users WHERE email = ?").get(email) as { id: number; password_hash: string; role: string } | undefined;
  // So khớp băm cả khi không có tài khoản để thời gian phản hồi không lộ email tồn tại.
  const match = bcrypt.compareSync(password, user?.password_hash ?? dummyHash()) && !!user;
  // Tài khoản khách đúng mật khẩu vẫn nhận cùng một thông báo: không tiết lộ ai là quản trị viên.
  if (!match || user!.role !== "admin") {
    await logAccess("login_fail", user?.id ?? null, email);
    return { error: "Email hoặc mật khẩu không đúng, hoặc tài khoản không có quyền quản trị." };
  }
  await createSession(user!.id, fd.get("remember") === "on");
  await logAccess("login_ok", user!.id, email);
  await flash("success", "Đăng nhập quản trị thành công.");
  redirect(safeAdminNext(fd.get("next")));
}

export async function adminLogout(): Promise<void> {
  const user = await getCurrentUser();
  if (user) await logAccess("logout", user.id, user.email);
  await destroySession();
  await flash("success", "Đã đăng xuất.");
  redirect("/admin/dang-nhap");
}

// ---------- Tài khoản quản trị ----------
export async function updateAdminProfile(_prev: AdminState, fd: FormData): Promise<AdminState> {
  const admin = await requireAdmin();
  const name = str(fd, "name", 80);
  const phone = str(fd, "phone", 20);
  const address = str(fd, "address", 250);
  const fieldErrors: Record<string, string> = {};
  if (name.length < 2) fieldErrors.name = "Vui lòng nhập họ tên.";
  if (!isValidVnPhone(phone)) fieldErrors.phone = "Số điện thoại không hợp lệ.";
  const gender = str(fd, "gender", 10);
  if (!["", "Nam", "Nữ", "Khác"].includes(gender)) fieldErrors.gender = "Giới tính không hợp lệ.";
  const birthday = str(fd, "birthday", 10);
  if (birthday && (!/^\d{4}-\d{2}-\d{2}$/.test(birthday) || isNaN(Date.parse(birthday)) || birthday > new Date().toISOString().slice(0, 10) || birthday < "1900-01-01")) fieldErrors.birthday = "Ngày sinh không hợp lệ.";
  const row = getDb().prepare("SELECT avatar FROM users WHERE id = ?").get(admin.id) as { avatar: string } | undefined;
  let avatar = row?.avatar ?? "";
  const file = fd.get("avatar");
  if (file instanceof File && file.size > 0) {
    if (file.size > 800 * 1024) fieldErrors.avatar = "Ảnh đại diện tối đa 800KB.";
    else { const r = await saveImage(file); if (r.error) fieldErrors.avatar = r.error; else { if (avatar) await removeUpload(avatar); avatar = r.url!; } }
  } else if (fd.get("avatar_remove") === "on" && avatar) { await removeUpload(avatar); avatar = ""; }
  if (Object.keys(fieldErrors).length) return { error: "Vui lòng kiểm tra lại thông tin.", fieldErrors };
  getDb().prepare("UPDATE users SET name = ?, phone = ?, address = ?, gender = ?, birthday = ?, avatar = ? WHERE id = ?").run(name, normalizePhone(phone), address, gender, birthday, avatar, admin.id);
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Đã cập nhật thông tin tài khoản." };
}

export async function changeAdminPassword(_prev: AdminState, fd: FormData): Promise<AdminState> {
  const admin = await requireAdmin();
  if (!rateLimit(`admin-pw:${admin.id}`, 6, 10 * 60_000)) return { error: "Bạn thử quá nhiều lần. Vui lòng đợi ít phút." };
  const current = String(fd.get("current") ?? "").slice(0, 100);
  const next = String(fd.get("next") ?? "").slice(0, 100);
  const confirm = String(fd.get("confirm") ?? "").slice(0, 100);
  const fieldErrors: Record<string, string> = {};
  if (!current) fieldErrors.current = "Nhập mật khẩu hiện tại.";
  if (next.length < 8) fieldErrors.next = "Mật khẩu mới tối thiểu 8 ký tự.";
  else if (next === current) fieldErrors.next = "Mật khẩu mới phải khác mật khẩu hiện tại.";
  if (next !== confirm) fieldErrors.confirm = "Mật khẩu nhập lại không khớp.";
  if (Object.keys(fieldErrors).length) return { error: "Vui lòng kiểm tra lại thông tin.", fieldErrors };
  const row = getDb().prepare("SELECT password_hash FROM users WHERE id = ?").get(admin.id) as { password_hash: string } | undefined;
  if (!row || !bcrypt.compareSync(current, row.password_hash)) return { error: "Mật khẩu hiện tại không đúng.", fieldErrors: { current: "Mật khẩu không đúng." } };
  getDb().prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(bcrypt.hashSync(next, 12), admin.id);
  await logAccess("password_changed", admin.id, admin.email);
  return { ok: true, message: "Đã đổi mật khẩu." };
}
