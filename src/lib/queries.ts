import { getDb } from "./db";

export interface Category { id: number; slug: string; name: string; description: string; kind: string; sort: number; parent_id: number | null; is_new: number; active: number }
export interface Brand { id: number; slug: string; name: string }
export interface Variant { id: number; product_id: number; storage: string; color: string; price: number; sale_price: number | null; stock: number; sku: string }

export interface Product {
  id: number; slug: string; name: string; category_id: number; brand_id: number;
  category_slug: string; category_name: string; category_kind: string; brand_name: string; brand_slug: string;
  short_desc: string; description: string; specs: [string, string][]; images: string[];
  condition: string; warranty: string; featured: boolean; is_new: boolean; bestseller: boolean; active: boolean;
  sale_ends_at: string | null; created_at: string;
  code: string; imageTitles: Record<string, string>; hasAvatar: boolean;
  variants: Variant[];
  // giá hiển thị đã tính theo thời hạn khuyến mãi
  price: number;          // giá bán hiện tại thấp nhất
  original: number;       // giá niêm yết của phiên bản có giá bán thấp nhất
  discountPercent: number;
  inStock: boolean;
}

interface ProductRow {
  id: number; slug: string; name: string; category_id: number; brand_id: number;
  category_slug: string; category_name: string; category_kind: string; brand_name: string; brand_slug: string;
  short_desc: string; description: string; specs: string; images: string; condition: string; warranty: string;
  featured: number; is_new: number; bestseller: number; active: number; sale_ends_at: string | null; created_at: string;
  code: string; image_meta: string;
}

const PRODUCT_SELECT = `
  SELECT p.*, c.slug AS category_slug, c.name AS category_name, c.kind AS category_kind,
         b.name AS brand_name, b.slug AS brand_slug
  FROM products p
  JOIN categories c ON c.id = p.category_id
  JOIN brands b ON b.id = p.brand_id`;

export function saleActive(endsAt: string | null): boolean {
  return !endsAt || new Date(endsAt).getTime() > Date.now();
}

export function effectivePrice(v: Variant, endsAt: string | null): number {
  return v.sale_price != null && saleActive(endsAt) ? v.sale_price : v.price;
}

function parseJson<T>(s: string, fallback: T): T {
  try { return JSON.parse(s) as T; } catch { return fallback; }
}

function hydrate(rows: ProductRow[]): Product[] {
  if (rows.length === 0) return [];
  const db = getDb();
  const ids = rows.map((r) => r.id);
  const variants = db
    .prepare(`SELECT * FROM variants WHERE product_id IN (${ids.map(() => "?").join(",")}) ORDER BY id`)
    .all(...ids) as Variant[];
  const byProduct = new Map<number, Variant[]>();
  for (const v of variants) {
    const list = byProduct.get(v.product_id) ?? [];
    list.push(v);
    byProduct.set(v.product_id, list);
  }
  return rows.map((r) => {
    const vs = byProduct.get(r.id) ?? [];
    const priced = vs.map((v) => ({ v, eff: effectivePrice(v, r.sale_ends_at) }));
    const inStockVariants = priced.filter((x) => x.v.stock > 0);
    const pool = inStockVariants.length ? inStockVariants : priced;
    const cheapest = pool.sort((a, b) => a.eff - b.eff)[0];
    const price = cheapest?.eff ?? 0;
    const original = cheapest?.v.price ?? 0;
    const meta = parseJson<{ titles?: Record<string, string>; avatar?: boolean }>(r.image_meta, {});
    return {
      ...r,
      imageTitles: meta.titles ?? {}, hasAvatar: meta.avatar !== false,
      specs: parseJson<[string, string][]>(r.specs, []),
      images: parseJson<string[]>(r.images, []),
      featured: !!r.featured, is_new: !!r.is_new, bestseller: !!r.bestseller, active: !!r.active,
      variants: vs,
      price, original,
      discountPercent: original > price ? Math.round(((original - price) / original) * 100) : 0,
      inStock: vs.some((v) => v.stock > 0),
    };
  });
}

export function getCategories(): Category[] {
  return getDb().prepare("SELECT * FROM categories ORDER BY sort, id").all() as Category[];
}
export function getCategory(slug: string): Category | undefined {
  return getDb().prepare("SELECT * FROM categories WHERE slug = ?").get(slug) as Category | undefined;
}

/** Danh mục cấp 1 đang hiển thị (dùng cho trang chủ, chân trang). */
export function getRootCategories(): Category[] {
  return getCategories().filter((c) => c.parent_id == null && c.active);
}

export const MAX_CATEGORY_LEVEL = 3;

/** Cấp của một danh mục (1, 2 hoặc 3) dựa trên chuỗi parent_id. */
export function categoryLevel(c: Category, byId: Map<number, Category>): number {
  let level = 1;
  let cur: Category | undefined = c;
  while (cur && cur.parent_id != null && level < 10) { cur = byId.get(cur.parent_id); level++; }
  return level;
}

/** Chuỗi tên đầy đủ, ví dụ "Smartwatch › Apple Watch › Apple Watch Ultra". */
export function categoryPath(c: Category, byId: Map<number, Category>): Category[] {
  const out: Category[] = [];
  let cur: Category | undefined = c;
  while (cur && out.length < 10) { out.unshift(cur); cur = cur.parent_id != null ? byId.get(cur.parent_id) : undefined; }
  return out;
}

/** id của danh mục và toàn bộ danh mục con cháu (để lọc sản phẩm theo danh mục cha). */
export function categoryDescendantIds(id: number, all: Category[] = getCategories()): number[] {
  const ids = [id];
  for (let i = 0; i < ids.length && ids.length < 500; i++) {
    for (const c of all) if (c.parent_id === ids[i] && !ids.includes(c.id)) ids.push(c.id);
  }
  return ids;
}

export interface ProductLite { id: number; slug: string; name: string; is_new: number; category_id: number }
export interface CategoryNode extends Category { children: CategoryNode[]; products: ProductLite[] }

/** Cây danh mục đang hiển thị: cấp 1 → cấp 2 → cấp 3 → sản phẩm (tối đa 8 sản phẩm / danh mục cấp 3). */
export function getCategoryTree(): CategoryNode[] {
  const all = getCategories().filter((c) => c.active);
  const prods = getDb()
    .prepare("SELECT id, slug, name, is_new, category_id FROM products WHERE active = 1 ORDER BY name")
    .all() as ProductLite[];
  const nodes = new Map<number, CategoryNode>(all.map((c) => [c.id, { ...c, children: [], products: [] }]));
  const roots: CategoryNode[] = [];
  for (const n of nodes.values()) {
    const parent = n.parent_id != null ? nodes.get(n.parent_id) : undefined;
    if (parent) parent.children.push(n); else if (n.parent_id == null) roots.push(n);
  }
  for (const p of prods) {
    const n = nodes.get(p.category_id);
    if (n && n.products.length < 8) n.products.push(p);
  }
  return roots;
}
export function getBrands(): Brand[] {
  return getDb().prepare("SELECT * FROM brands ORDER BY name").all() as Brand[];
}

export interface ProductFilters {
  category?: string; brand?: string; q?: string;
  minPrice?: number; maxPrice?: number; storage?: string; color?: string;
  sort?: "newest" | "price-asc" | "price-desc" | "discount";
  flag?: "featured" | "new" | "bestseller" | "sale";
  page?: number; perPage?: number; includeInactive?: boolean;
}

function likeEscape(s: string) { return s.replace(/[\\%_]/g, (m) => "\\" + m); }

export function listProducts(f: ProductFilters = {}): { items: Product[]; total: number; page: number; pages: number } {
  const where: string[] = [];
  const params: (string | number)[] = [];
  if (!f.includeInactive) where.push("p.active = 1");
  if (f.category) {
    const cat = getCategory(f.category);
    const ids = cat ? categoryDescendantIds(cat.id) : [-1];
    where.push(`c.id IN (${ids.map(() => "?").join(",")})`);
    params.push(...ids);
  }
  if (f.brand) { where.push("b.slug = ?"); params.push(f.brand); }
  if (f.q) {
    const tokens = f.q.trim().split(/\s+/).filter(Boolean).slice(0, 6);
    for (const t of tokens) {
      where.push("(p.name LIKE ? ESCAPE '\\' OR b.name LIKE ? ESCAPE '\\' OR c.name LIKE ? ESCAPE '\\')");
      const like = `%${likeEscape(t)}%`;
      params.push(like, like, like);
    }
  }
  if (f.flag === "featured") where.push("p.featured = 1");
  if (f.flag === "new") where.push("p.is_new = 1");
  if (f.flag === "bestseller") where.push("p.bestseller = 1");

  const sql = `${PRODUCT_SELECT} ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY p.id DESC`;
  let items = hydrate(getDb().prepare(sql).all(...params) as ProductRow[]);

  if (f.flag === "sale") items = items.filter((p) => p.discountPercent > 0);
  if (f.minPrice != null) items = items.filter((p) => p.price >= f.minPrice!);
  if (f.maxPrice != null) items = items.filter((p) => p.price <= f.maxPrice!);
  if (f.storage) items = items.filter((p) => p.variants.some((v) => v.storage === f.storage));
  if (f.color) items = items.filter((p) => p.variants.some((v) => v.color === f.color));

  switch (f.sort) {
    case "price-asc": items.sort((a, b) => a.price - b.price); break;
    case "price-desc": items.sort((a, b) => b.price - a.price); break;
    case "discount": items.sort((a, b) => b.discountPercent - a.discountPercent); break;
    default: break; // newest (id DESC)
  }

  const perPage = f.perPage ?? 12;
  const total = items.length;
  const pages = Math.max(1, Math.ceil(total / perPage));
  const page = Math.min(Math.max(1, f.page ?? 1), pages);
  return { items: items.slice((page - 1) * perPage, page * perPage), total, page, pages };
}

export function getProductBySlug(slug: string, includeInactive = false): Product | undefined {
  const row = getDb()
    .prepare(`${PRODUCT_SELECT} WHERE p.slug = ? ${includeInactive ? "" : "AND p.active = 1"}`)
    .get(slug) as ProductRow | undefined;
  return row ? hydrate([row])[0] : undefined;
}

export function getProductById(id: number): Product | undefined {
  const row = getDb().prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(id) as ProductRow | undefined;
  return row ? hydrate([row])[0] : undefined;
}

export function getRelated(p: Product, limit = 4): Product[] {
  const rows = getDb()
    .prepare(`${PRODUCT_SELECT} WHERE p.active = 1 AND p.category_id = ? AND p.id != ? ORDER BY (p.brand_id = ?) DESC, p.id DESC LIMIT ?`)
    .all(p.category_id, p.id, p.brand_id, limit) as ProductRow[];
  return hydrate(rows);
}

export function getFacets(category?: string): { storages: string[]; colors: string[]; brands: Brand[] } {
  const db = getDb();
  const cat = category ? getCategory(category) : undefined;
  const ids = category ? (cat ? categoryDescendantIds(cat.id) : [-1]) : [];
  const catClause = category ? `AND c.id IN (${ids.map(() => "?").join(",")})` : "";
  const args = ids;
  const storages = db.prepare(
    `SELECT DISTINCT v.storage AS s FROM variants v JOIN products p ON p.id = v.product_id JOIN categories c ON c.id = p.category_id
     WHERE p.active = 1 AND v.storage != '' ${catClause} ORDER BY CAST(v.storage AS INTEGER), v.storage`,
  ).all(...args) as { s: string }[];
  const colors = db.prepare(
    `SELECT DISTINCT v.color AS s FROM variants v JOIN products p ON p.id = v.product_id JOIN categories c ON c.id = p.category_id
     WHERE p.active = 1 AND v.color != '' ${catClause} ORDER BY v.color`,
  ).all(...args) as { s: string }[];
  const brands = db.prepare(
    `SELECT DISTINCT b.* FROM brands b JOIN products p ON p.brand_id = b.id JOIN categories c ON c.id = p.category_id
     WHERE p.active = 1 ${catClause} ORDER BY b.name`,
  ).all(...args) as Brand[];
  return { storages: storages.map((r) => r.s), colors: colors.map((r) => r.s), brands };
}

export interface Banner { id: number; title: string; subtitle: string; cta_label: string; link: string; image: string; theme: string; sort: number; active: number }
export function getBanners(all = false): Banner[] {
  return getDb().prepare(`SELECT * FROM banners ${all ? "" : "WHERE active = 1"} ORDER BY sort, id`).all() as Banner[];
}

export interface PageRow { slug: string; title: string; content: string; updated_at: string }
export function getPage(slug: string): PageRow | undefined {
  return getDb().prepare("SELECT * FROM pages WHERE slug = ?").get(slug) as PageRow | undefined;
}
export function getPages(): PageRow[] {
  return getDb().prepare("SELECT * FROM pages ORDER BY title").all() as PageRow[];
}

export interface Coupon { id: number; code: string; type: "percent" | "fixed"; value: number; min_order: number; max_discount: number | null; max_uses: number | null; used: number; starts_at: string | null; ends_at: string | null; active: number }

export function validateCoupon(code: string, subtotal: number): { ok: true; coupon: Coupon; discount: number } | { ok: false; error: string } {
  const c = getDb().prepare("SELECT * FROM coupons WHERE code = ? COLLATE NOCASE").get(code.trim()) as Coupon | undefined;
  if (!c || !c.active) return { ok: false, error: "Mã giảm giá không hợp lệ." };
  const now = Date.now();
  if (c.starts_at && new Date(c.starts_at).getTime() > now) return { ok: false, error: "Mã giảm giá chưa đến thời gian áp dụng." };
  if (c.ends_at && new Date(c.ends_at).getTime() < now) return { ok: false, error: "Mã giảm giá đã hết hạn." };
  if (c.max_uses != null && c.used >= c.max_uses) return { ok: false, error: "Mã giảm giá đã hết lượt sử dụng." };
  if (subtotal < c.min_order) return { ok: false, error: `Đơn hàng tối thiểu ${new Intl.NumberFormat("vi-VN").format(c.min_order)}đ để dùng mã này.` };
  let discount = c.type === "percent" ? Math.floor((subtotal * c.value) / 100) : c.value;
  if (c.max_discount != null) discount = Math.min(discount, c.max_discount);
  discount = Math.min(discount, subtotal);
  return { ok: true, coupon: c, discount };
}
