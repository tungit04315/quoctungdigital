// Hằng số và hàm thuần dùng chung cho cả client và server (không import database).

export const SEO_LIMITS = { title: 70, keywords: 70, description: 160, mainKeyword: 100 } as const;
export const MAX_SCHEMA_CHARS = 30_000;

export type SeoScope = "route" | "page" | "category" | "product";

export const SEO_SCOPE_LABEL: Record<SeoScope, string> = {
  route: "Trang hệ thống", page: "Trang nội dung", category: "Danh mục", product: "Sản phẩm",
};

export const ROBOTS_FLAGS = [
  ["nofollow", "No Follow"], ["noarchive", "No Archive"], ["noimageindex", "No Image Index"], ["nosnippet", "No Snippet"],
] as const;
export type RobotsFlag = (typeof ROBOTS_FLAGS)[number][0];
export const isRobotsFlag = (v: string): v is RobotsFlag => ROBOTS_FLAGS.some(([k]) => k === v);

export interface SeoMeta {
  seo_title: string; seo_keywords: string; seo_description: string; main_keyword: string;
  robots_index: boolean; robots_flags: RobotsFlag[]; schema_json: string;
}

export const emptySeo = (): SeoMeta => ({
  seo_title: "", seo_keywords: "", seo_description: "", main_keyword: "", robots_index: true, robots_flags: [], schema_json: "",
});

export function isEmptySeo(s: SeoMeta): boolean {
  return !s.seo_title && !s.seo_keywords && !s.seo_description && !s.main_keyword && s.robots_index && s.robots_flags.length === 0 && !s.schema_json.trim();
}

/** Các trang hệ thống (không nằm trong bảng dữ liệu) có thể cấu hình SEO. `key` dùng làm khóa lưu trong seo_meta. */
export const SYSTEM_ROUTES = [
  { key: "home", path: "/", label: "Trang chủ", description: "Trang chủ website bán hàng." },
  { key: "khuyen-mai", path: "/khuyen-mai", label: "Khuyến mãi", description: "Sản phẩm giảm giá và mã ưu đãi đang áp dụng." },
  { key: "lien-he", path: "/lien-he", label: "Liên hệ & tư vấn", description: "Thông tin liên hệ và biểu mẫu gửi yêu cầu tư vấn." },
  { key: "tra-cuu-don-hang", path: "/tra-cuu-don-hang", label: "Tra cứu đơn hàng", description: "Tra cứu trạng thái đơn hàng bằng mã đơn và số điện thoại." },
] as const;
export type RouteKey = (typeof SYSTEM_ROUTES)[number]["key"];
export const getSystemRoute = (key: string) => SYSTEM_ROUTES.find((r) => r.key === key);

/** Trang "giới thiệu" gắn với đường dẫn /gioi-thieu: không đổi đường dẫn, không ẩn, không xóa. */
export const LOCKED_PAGE_SLUG = "gioi-thieu";

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Tạo đường dẫn không dấu từ tiêu đề tiếng Việt. */
export function slugifyVi(input: string): string {
  return input
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d").replace(/Đ/g, "d")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

/** Bỏ thẻ HTML, gom khoảng trắng — dùng để lấy đoạn trích cho mô tả SEO. */
export function stripHtml(html: string): string {
  return html
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<\/(p|div|h[1-6]|li|tr|blockquote)>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ").trim();
}

/** Cắt chuỗi tại ranh giới từ, không vượt quá `max` ký tự. */
export function clip(text: string, max: number): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const i = cut.lastIndexOf(" ");
  return (i > max * 0.6 ? cut.slice(0, i) : cut).replace(/[\s,;:.\-–—]+$/, "");
}

/** Gợi ý nội dung SEO từ tiêu đề / mô tả / nội dung của trang (nút "Tạo seo"). */
export function suggestSeo(src: { title: string; description?: string; contentHtml?: string }): Pick<SeoMeta, "seo_title" | "seo_keywords" | "seo_description" | "main_keyword"> {
  const title = src.title.trim();
  const body = stripHtml(src.contentHtml ?? "");
  const desc = (src.description ?? "").trim() || body;
  return {
    seo_title: clip(title, SEO_LIMITS.title),
    seo_keywords: clip(title, SEO_LIMITS.keywords),
    seo_description: clip(desc, SEO_LIMITS.description),
    main_keyword: clip(title, SEO_LIMITS.mainKeyword),
  };
}

/** Chuỗi JSON-LD an toàn để đặt trong thẻ <script>: không thể "thoát" khỏi thẻ bằng </script>. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
}

export type SchemaCheck = { ok: true; pretty: string; empty: boolean } | { ok: false; error: string };

/** Kiểm tra Schema JSON do quản trị nhập: phải là JSON hợp lệ (đối tượng hoặc mảng đối tượng). Rỗng là hợp lệ (dùng schema tự động). */
export function validateSchemaJson(text: string): SchemaCheck {
  const t = text.trim();
  if (!t) return { ok: true, pretty: "", empty: true };
  if (t.length > MAX_SCHEMA_CHARS) return { ok: false, error: `Schema JSON quá dài (tối đa ${MAX_SCHEMA_CHARS.toLocaleString("vi-VN")} ký tự).` };
  let v: unknown;
  try { v = JSON.parse(t); } catch (e) { return { ok: false, error: `Schema JSON không hợp lệ: ${(e as Error).message}` }; }
  const isObj = (x: unknown) => !!x && typeof x === "object" && !Array.isArray(x);
  if (!(isObj(v) || (Array.isArray(v) && v.length > 0 && v.every(isObj)))) return { ok: false, error: "Schema JSON phải là một đối tượng { … } hoặc mảng các đối tượng." };
  return { ok: true, pretty: JSON.stringify(v, null, 2), empty: false };
}
