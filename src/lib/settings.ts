import { getDb } from "./db";
import { SITE } from "./config";

/* ===== Kiểu dữ liệu cấu hình ===== */
export interface Spacing { on: boolean; left: number; right: number; bottom: number }
export interface Company {
  name: string; address: string; email: string; hotline: string; phone: string; phone1: string; zalo: string;
  website: string; fanpage: string; mapCoords: string; mapLink: string; workingHours: string;
  mapIframe: string; analytics: string; searchConsole: string; headJs: string; bodyJs: string; firewall: string;
}
export interface PopupCfg { enabled: boolean; repeat: boolean; title: string; content: string; link: string; image: string }
export interface HotlineCfg {
  enabled: boolean; template: 1 | 2 | 3; bgIcon: string; bgHotline: string; textColor: string;
  desktop: Spacing; mobile: Spacing; image: string; title: string; phones: string;
}
/** image: ảnh biểu tượng tải lên (/uploads/…); fa: lớp Font Awesome đã kiểm tra (vd. "fa-brands fa-facebook"). Ưu tiên: image > fa > biểu tượng vẽ sẵn theo kênh. */
export interface SocialItem { type: string; url: string; label?: string; image?: string; fa?: string }
/** Mẫu 1-2: dãy nút cố định (cũ). Mẫu 3-7: nút mở rộng có hiệu ứng (Orbit, Smart Card, Glass Dock, Minimal Stack, Human Chat). */
export interface SocialCfg {
  enabled: boolean; template: 1 | 2 | 3 | 4 | 5 | 6 | 7; bg: string; textColor: string; desktop: Spacing; mobile: Spacing; items: SocialItem[];
  effect: "pulse" | "shake" | "bounce" | "glow" | "none"; defaultOpen: boolean; showBadge: boolean;
  /** Màu các nút con (mẫu 3-7): brand = màu thương hiệu từng kênh; main = theo màu nút chính; custom = itemBg / itemText. */
  itemMode: "brand" | "main" | "custom"; itemBg: string; itemText: string;
  title: string; subtitle: string; message: string; ctaLabel: string; ctaUrl: string; avatar: string;
}

/** Nhận diện thương hiệu: logo, favicon, nội dung chân trang. Trống = dùng giao diện mặc định. */
export interface BrandingCfg { logo: string; favicon: string; footerHtml: string; copyright: string }
export const DEFAULT_COPYRIGHT = "© {year} {name} – GiftPro. Giá và khuyến mãi có thể thay đổi, vui lòng liên hệ để xác nhận trước khi mua.";

export { SOCIAL_TYPES } from "./settings-shared";

export const DEFAULT_FIREWALL = '{\n    "firewall": false\n}';

/* ===== Mặc định: lấy từ cấu hình hiện có của dự án (SITE), không bịa dữ liệu ===== */
export function companyDefaults(): Company {
  return {
    name: SITE.legalName, address: SITE.address, email: SITE.email, hotline: SITE.phoneDisplay, phone: "", phone1: "",
    zalo: SITE.zalo, website: SITE.url, fanpage: "", mapCoords: "", mapLink: "", workingHours: "",
    mapIframe: "", analytics: "", searchConsole: SITE.gscVerification ? `<meta name="google-site-verification" content="${SITE.gscVerification}" />` : "",
    headJs: "", bodyJs: "", firewall: DEFAULT_FIREWALL,
  };
}
const sp = (left: number, right: number, bottom: number): Spacing => ({ on: true, left, right, bottom });
export const brandingDefaults = (): BrandingCfg => ({ logo: "", favicon: "", footerHtml: "", copyright: DEFAULT_COPYRIGHT });
export const popupDefaults = (): PopupCfg => ({ enabled: false, repeat: false, title: "", content: "", link: "", image: "" });
export const hotlineDefaults = (): HotlineCfg => ({
  enabled: true, template: 1, bgIcon: "#2563eb", bgHotline: "#2563eb", textColor: "#ffffff",
  desktop: sp(0, 16, 16), mobile: sp(0, 16, 16), image: "", title: "Hotline", phones: "",
});
export const socialDefaults = (): SocialCfg => ({
  enabled: true, template: 1, bg: "#0068ff", textColor: "#ffffff",
  desktop: sp(0, 16, 84), mobile: sp(0, 16, 84), items: SITE.zalo ? [{ type: "zalo", url: SITE.zalo }] : [],
  effect: "pulse", defaultOpen: false, showBadge: false, itemMode: "brand", itemBg: "#0068ff", itemText: "#ffffff",
  title: "Xin chào! 👋", subtitle: "Đang online • Phản hồi nhanh", message: "Bạn cần hỗ trợ vấn đề gì? Hãy chọn kênh liên hệ bên dưới nhé!",
  ctaLabel: "Nhắn tin cho tôi", ctaUrl: "", avatar: "",
});

/* ===== Đọc/ghi ===== */
function readRaw<T extends object>(key: string): Partial<T> | null {
  const row = getDb().prepare("SELECT value FROM site_settings WHERE key = ?").get(key) as { value: string } | undefined;
  if (!row) return null;
  try { const v = JSON.parse(row.value); return v && typeof v === "object" ? v : null; } catch { return null; }
}
export function writeSetting(key: string, value: object): void {
  getDb().prepare("INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at")
    .run(key, JSON.stringify(value));
}

export const getCompany = (): Company => ({ ...companyDefaults(), ...(readRaw<Company>("company") ?? {}) });
export const getBranding = (): BrandingCfg => ({ ...brandingDefaults(), ...(readRaw<BrandingCfg>("branding") ?? {}) });
export const getPopup = (): PopupCfg => ({ ...popupDefaults(), ...(readRaw<PopupCfg>("popup") ?? {}) });
export function getHotline(): HotlineCfg {
  const d = hotlineDefaults(); const s = readRaw<HotlineCfg>("hotline") ?? {};
  const cfg = { ...d, ...s, desktop: { ...d.desktop, ...(s.desktop ?? {}) }, mobile: { ...d.mobile, ...(s.mobile ?? {}) } };
  // Chưa cấu hình số điện thoại thì dùng hotline trong cấu hình chung (không dùng số giả).
  if (!cfg.phones.trim()) cfg.phones = getCompany().hotline;
  return cfg;
}
export function getSocial(): SocialCfg {
  const d = socialDefaults(); const s = readRaw<SocialCfg>("social") ?? {};
  return { ...d, ...s, desktop: { ...d.desktop, ...(s.desktop ?? {}) }, mobile: { ...d.mobile, ...(s.mobile ?? {}) }, items: s.items ?? d.items };
}

/* ===== Tiện ích ===== */
export const digits = (s: string) => s.replace(/[^\d+]/g, "");
export function phoneList(s: string): { display: string; tel: string }[] {
  return s.split(/\s+-\s+|[,;\n]+/).map((x) => x.trim()).filter((x) => digits(x).length >= 8).slice(0, 6).map((x) => ({ display: x, tel: digits(x) }));
}
/** Chỉ chấp nhận http(s) hoặc đường dẫn nội bộ cho liên kết do quản trị nhập (chặn javascript:). */
export function safeUrl(u: string): string {
  const t = u.trim();
  if (!t) return "";
  if (t.startsWith("/") && !t.startsWith("//")) return t;
  try { const x = new URL(t); return x.protocol === "http:" || x.protocol === "https:" ? x.toString() : ""; } catch { return ""; }
}
export function normHex(v: string, fallback: string): string {
  const m = /^#?([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(v.trim());
  return m ? `#${m[1].toLowerCase()}` : fallback;
}
/** Lấy `src` an toàn từ mã nhúng Google Maps; chỉ chấp nhận https://www.google.com/maps/embed. */
export function mapEmbedSrc(code: string): string | null {
  const m = /<iframe[^>]*\ssrc\s*=\s*["']([^"']+)["']/i.exec(code);
  if (!m) return null;
  const src = m[1].replace(/&amp;/g, "&");
  return src.startsWith("https://www.google.com/maps/embed") ? src : null;
}
export function gscToken(meta: string): string | null {
  const m = /<meta[^>]*name\s*=\s*["']google-site-verification["'][^>]*content\s*=\s*["']([^"']+)["']/i.exec(meta);
  return m ? m[1] : null;
}

/** Thông tin liên hệ hiển thị ở website (lấy từ Cấu hình chung, mặc định theo SITE). */
export function contactInfo() {
  const c = getCompany();
  const first = phoneList(c.hotline)[0];
  return {
    name: c.name, address: c.address, email: c.email, hotline: first?.display ?? c.hotline, tel: first?.tel ?? SITE.phone,
    zalo: safeUrl(c.zalo), fanpage: safeUrl(c.fanpage), workingHours: c.workingHours, mapLink: safeUrl(c.mapLink), mapSrc: mapEmbedSrc(c.mapIframe),
    extraPhones: [c.phone, c.phone1].filter((p) => p.trim()),
  };
}
