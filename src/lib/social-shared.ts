// Hằng số và hàm thuần dùng chung cho cả server (trang công khai) và client (xem trước trong admin).
import { SOCIAL_TYPES } from "./settings-shared";

export type SocialTemplate = 1 | 2 | 3 | 4 | 5 | 6 | 7;
export const SOCIAL_TEMPLATES: { id: SocialTemplate; name: string; hint: string }[] = [
  { id: 1, name: "Mẫu 1 · Nút tròn", hint: "Dãy nút tròn cố định" },
  { id: 2, name: "Mẫu 2 · Nút chữ", hint: "Dãy nút chữ cố định" },
  { id: 3, name: "Premium Orbit", hint: "Nút chính mở các kênh theo vòng cung" },
  { id: 4, name: "Smart Card", hint: "Thẻ liên hệ có lời chào và trạng thái online" },
  { id: 5, name: "Glass Dock", hint: "Thanh kính mờ phong cách hiện đại" },
  { id: 6, name: "Minimal Stack", hint: "Danh sách nút gọn, tối giản" },
  { id: 7, name: "Human Chat", hint: "Ảnh nhân viên tư vấn kèm lời chào" },
];
/** Mẫu có hộp mở rộng, hiệu ứng thu hút và trạng thái đóng/mở. */
export const isFxTemplate = (t: number): t is 3 | 4 | 5 | 6 | 7 => t >= 3 && t <= 7;

export const FX_EFFECTS = [
  ["pulse", "Pulse (sóng lan tỏa)"], ["shake", "Shake (rung lắc)"], ["bounce", "Bounce (nhảy)"], ["glow", "Glow (phát sáng)"], ["none", "Tĩnh (không hiệu ứng)"],
] as const;
export type FxEffect = (typeof FX_EFFECTS)[number][0];
export const isFxEffect = (v: string): v is FxEffect => FX_EFFECTS.some(([k]) => k === v);

/** Màu thương hiệu của từng kênh (dùng cho mẫu 3-7). */
export const SOCIAL_BRAND: Record<string, string> = {
  zalo: "#0068ff", messenger: "#0084ff", facebook: "#1877f2", whatsapp: "#25d366", telegram: "#229ed9",
  tiktok: "#000000", youtube: "#ff0000", instagram: "#e4405f", email: "#ef4444", phone: "#22c55e",
};
export const SOCIAL_DESC: Record<string, string> = {
  zalo: "Trò chuyện qua Zalo", messenger: "Nhắn tin qua Messenger", facebook: "Fanpage Facebook", whatsapp: "Nhắn tin qua WhatsApp",
  telegram: "Nhắn tin qua Telegram", tiktok: "Kênh TikTok của chúng tôi", youtube: "Kênh YouTube của chúng tôi", instagram: "Trang Instagram",
  email: "Gửi email cho chúng tôi", phone: "Gọi điện tư vấn",
};
export const socialLabel = (type: string, label?: string) => label?.trim() || (type === "phone" ? "Gọi ngay" : SOCIAL_TYPES[type] ?? type);

/** Mục đã xử lý để hiển thị: liên kết đã kiểm tra an toàn ở server. */
export interface FxItem { type: string; href: string; label: string; desc: string; external: boolean; image?: string; fa?: string }

/** Ảnh biểu tượng chỉ nhận tệp đã tải lên kho ảnh của website. */
export const SOCIAL_IMAGE_RE = /^\/uploads\/[a-f0-9]{24}\.(?:jpg|png|webp|gif|avif)$/;

/**
 * Chuẩn hóa mã Font Awesome do quản trị dán vào: nhận chuỗi lớp ("fa-brands fa-facebook") hoặc cả thẻ
 * (<i class="fa-brands fa-facebook"></i>). Chỉ giữ các lớp dạng fa / fa-xxx (tối đa 5) nên không thể chèn HTML hay lớp CSS khác.
 * Trả về chuỗi lớp sạch; "" nếu rỗng; null nếu không hợp lệ.
 */
export function parseFaClass(raw: string): string | null {
  const input = String(raw ?? "").trim();
  if (!input) return "";
  const m = /class\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(input);
  const classes = (m ? (m[1] ?? m[2] ?? "") : input).trim();
  if (!classes || classes.length > 80 || /[<>"'=]/.test(classes)) return null;
  const tokens = classes.split(/\s+/);
  if (tokens.length > 5 || !tokens.every((t) => /^fa(?:[a-z]{0,3})?$|^fa-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t))) return null;
  if (!tokens.some((t) => t.startsWith("fa-") && !/^fa-(solid|regular|brands|light|thin|duotone|sharp|classic)$/.test(t))) return null; // phải có tên biểu tượng
  return [...new Set(tokens)].join(" ");
}

/** Vị trí các nút theo vòng cung của mẫu Orbit; k = 0 là nút gần nút chính nhất (phía dưới). */
export function orbitOffsets(n: number): { x: number; y: number }[] {
  const amp = Math.min(70, 24 * n);
  return Array.from({ length: n }, (_, k) => ({ x: Math.round(4 + amp * Math.sin((Math.PI * (k + 1)) / (n + 1))), y: -(k + 1) * 58 }));
}

interface SpacingLike { on: boolean; left: number; right: number; bottom: number }
const hex = (v: string, fb: string) => (/^#[0-9a-f]{3,8}$/i.test(v) ? v : fb);

/**
 * CSS cho nút liên hệ mở rộng (mẫu 3-7). Màu chỉ nhận mã #hex đã kiểm tra nên an toàn khi đưa vào <style>.
 * `preview`: đặt tuyệt đối trong khung xem trước của trang quản trị thay vì cố định theo màn hình.
 */
export function fxCss(o: { d: SpacingLike; m: SpacingLike; accent: string; text: string; preview?: boolean }): string {
  const c = hex(o.accent, "#0068ff"); const t = hex(o.text, "#ffffff");
  const vars = (p: SpacingLike) => (p.left > 0
    ? "--s:-1;--al:flex-start;--org:left;--r:auto;--l:6px;--row:row-reverse;--tr:auto;--tl:56px;"
    : "--s:1;--al:flex-end;--org:right;--r:6px;--l:auto;--row:row;--tr:56px;--tl:auto;");
  const place = (p: SpacingLike) => `${p.left > 0 ? `left:${p.left}px;right:auto;` : `right:${p.right}px;left:auto;`}bottom:${p.bottom}px;`;
  const pos = o.preview
    ? `.tmf{position:absolute;display:flex;z-index:5;${o.d.left > 0 ? "left:16px;right:auto;" : "right:16px;left:auto;"}bottom:16px;${vars(o.d)}}`
    : `.tmf{position:fixed;z-index:30;display:none;${place(o.d)}${vars(o.d)}}` +
      `@media (min-width:768px){.tmf{display:${o.d.on ? "flex" : "none"};${place(o.d)}${vars(o.d)}}}` +
      `@media (max-width:767px){.tmf{display:${o.m.on ? "flex" : "none"};${place(o.m)}${vars(o.m)}}}`;
  return pos +
    `.tmf{--c:${c};--t:${t};flex-direction:column;align-items:var(--al);font-size:14px;line-height:1.35;color:#1e293b;-webkit-tap-highlight-color:transparent}` +
    `.tmf *,.tmf *::before,.tmf *::after{box-sizing:border-box}:where(.tmf) a{text-decoration:none;color:inherit}:where(.tmf) button{font:inherit;cursor:pointer;border:0;background:none;padding:0;color:inherit}` +
    `.tmf svg{display:block}.tmf-wrap{display:flex;flex-direction:column;align-items:var(--al)}` +
    // Biểu tượng tùy chỉnh (ảnh tải lên / Font Awesome): ảnh phủ kín ô tròn, biểu tượng căn giữa
    `.tmf-ob,.tmf-oic,.tmf-rc{position:relative}.tmf-gfa{display:block;line-height:1;text-align:center}` +
    `.tmf-in{animation:tmf-pop .65s cubic-bezier(.175,.885,.32,1.275) both}` +
    // Nút chính
    `.tmf-tg{position:relative;display:flex;align-items:center;justify-content:center;width:56px;height:56px;border-radius:9999px;background:var(--c);color:var(--t);box-shadow:0 10px 25px rgb(0 0 0/.28);transition:transform .2s}` +
    `.tmf-tg:hover{transform:scale(1.06)}.tmf-tg:active{transform:scale(.95)}.tmf-tg:focus-visible,.tmf a:focus-visible,.tmf-x:focus-visible{outline:2px solid var(--c);outline-offset:3px}` +
    // Hiệu ứng thu hút
    `.fx-pulse::before,.fx-pulse::after{content:"";position:absolute;inset:-6px;border-radius:inherit;background:var(--c);opacity:.6;z-index:-1;animation:tmf-pulse 2s cubic-bezier(0,0,.2,1) infinite}.fx-pulse::after{animation-delay:.8s}` +
    `.fx-shake{animation:tmf-shake 2.5s infinite ease-in-out}.fx-bounce{animation:tmf-bounce 1.8s infinite}.fx-glow{animation:tmf-glow 1.6s infinite alternate}` +
    `@keyframes tmf-pop{0%{opacity:0;transform:scale(.2) translateY(40px)}60%{opacity:1;transform:scale(1.08) translateY(-4px)}80%{transform:scale(.96) translateY(2px)}100%{opacity:1;transform:none}}` +
    `@keyframes tmf-pulse{0%{transform:scale(.95);opacity:.7}100%{transform:scale(1.6);opacity:0}}` +
    `@keyframes tmf-shake{0%,100%,60%{transform:rotate(0)}10%,30%,50%{transform:rotate(-10deg) scale(1.05)}20%,40%{transform:rotate(10deg) scale(1.05)}}` +
    `@keyframes tmf-bounce{0%,20%,50%,80%,100%{transform:translateY(0)}40%{transform:translateY(-16px) scale(1.05)}60%{transform:translateY(-7px)}}` +
    `@keyframes tmf-glow{0%{box-shadow:0 0 5px color-mix(in srgb,var(--c) 40%,transparent),0 0 10px color-mix(in srgb,var(--c) 20%,transparent);transform:scale(1)}100%{box-shadow:0 0 25px color-mix(in srgb,var(--c) 90%,transparent),0 0 45px color-mix(in srgb,var(--c) 70%,transparent);transform:scale(1.08)}}` +
    // Hộp mở rộng dùng chung
    `.tmf-panel{align-self:var(--al);visibility:hidden;opacity:0;transform:scale(0);transform-origin:bottom var(--org);transition:transform .3s,opacity .3s,visibility 0s linear .3s}` +
    `.tmf.open .tmf-panel{visibility:visible;opacity:1;transform:scale(1);transition-delay:0s}` +
    // Mẫu 3: Orbit
    `.tmf-orbit{position:relative;width:56px;height:56px;align-self:var(--al)}` +
    `.tmf-oi{position:absolute;bottom:6px;right:var(--r);left:var(--l);display:flex;flex-direction:var(--row);align-items:center;gap:10px;opacity:0;visibility:hidden;pointer-events:none;transform:scale(.3);transition:transform .4s cubic-bezier(.34,1.56,.64,1),opacity .3s,visibility 0s linear .4s}` +
    `.tmf.open .tmf-oi{opacity:1;visibility:visible;pointer-events:auto;transform:translate(calc(var(--s)*var(--tx)*-1),var(--ty)) scale(1);transition-delay:calc(var(--i)*25ms),calc(var(--i)*25ms),0s}` +
    `.tmf-ob{display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:9999px;color:#fff;box-shadow:0 8px 16px rgb(0 0 0/.25);transition:transform .2s}.tmf-oi:hover .tmf-ob{transform:scale(1.1)}` +
    `.tmf-ol{padding:6px 12px;border-radius:12px;background:#fff;color:#1e293b;font-size:12px;font-weight:600;white-space:nowrap;box-shadow:0 4px 10px rgb(0 0 0/.15);opacity:0;transition:opacity .2s}.tmf-oi:hover .tmf-ol,.tmf-oi:focus-visible .tmf-ol{opacity:1}` +
    // Mẫu 4: Smart Card và mẫu 7: Human Chat (hộp thoại)
    `.tmf-card,.tmf-hc{width:min(320px,calc(100vw - 32px));margin-bottom:16px;padding:20px;border:1px solid #f1f5f9;border-radius:24px;background:#fff;box-shadow:0 25px 50px -12px rgb(0 0 0/.3);max-height:calc(100vh - 190px);max-height:calc(100dvh - 190px);overflow-y:auto}` +
    `.tmf-hd{display:flex;align-items:flex-start;justify-content:space-between;gap:8px}.tmf-card .tmf-hd{padding-bottom:12px;border-bottom:1px solid #f1f5f9}` +
    `.tmf-ttl{font-size:16px;font-weight:700;color:#1e293b}.tmf-sub{display:flex;align-items:center;gap:6px;margin-top:2px;font-size:11px;font-weight:500;color:#64748b}.tmf-dot{width:8px;height:8px;border-radius:9999px;background:#10b981;flex:none}` +
    `.tmf-x{display:flex;align-items:center;justify-content:center;flex:none;width:28px;height:28px;border-radius:9999px;background:#f1f5f9;color:#64748b;transition:background .2s}.tmf-x:hover{background:#e2e8f0}` +
    `.tmf-msg{margin:14px 0 8px;font-size:12px;font-weight:600;line-height:1.5;color:#64748b}.tmf-hc .tmf-msg{margin:4px 0 16px;font-weight:400;color:#475569}` +
    `.tmf-opt{display:flex;align-items:center;gap:12px;margin-top:8px;padding:12px;border:1px solid #f1f5f9;border-radius:16px;background:#f8fafc;transition:background .2s,border-color .2s}.tmf-opt:hover{background:#eff6ff;border-color:#bfdbfe}` +
    `.tmf-oic{display:flex;align-items:center;justify-content:center;flex:none;width:36px;height:36px;border-radius:12px;color:#fff}.tmf-ot{font-size:12px;font-weight:700;color:#1e293b}.tmf-od{font-size:11px;color:#64748b}` +
    `.tmf-bdg{position:absolute;top:-4px;right:-4px;display:flex;align-items:center;justify-content:center;width:20px;height:20px;border:2px solid #fff;border-radius:9999px;background:#ef4444;color:#fff;font-size:10px;font-weight:700}` +
    `.tmf-cta{display:block;width:100%;margin-bottom:16px;padding:12px 16px;border-radius:16px;background:var(--c);color:var(--t)!important;font-size:12px;font-weight:600;text-align:center;box-shadow:0 6px 14px rgb(0 0 0/.18)}` +
    `.tmf-row{display:flex;flex-wrap:wrap;align-items:flex-start;justify-content:space-between;gap:10px;padding-top:12px;border-top:1px solid #f1f5f9}.tmf-ri{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:48px}` +
    `.tmf-rc{display:flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:9999px;color:#fff;transition:transform .2s}.tmf-ri:hover .tmf-rc{transform:scale(1.1)}.tmf-rl{font-size:10px;font-weight:500;color:#64748b}` +
    // Mẫu 5: Glass Dock
    `.tmf-glass .tmf-tg{border:1px solid rgb(255 255 255/.6);border-radius:16px;background:rgb(255 255 255/.85);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);color:#1e293b}` +
    `.tmf-dock{display:flex;flex-direction:column;align-items:center;gap:10px;margin-bottom:12px;padding:12px;border:1px solid rgb(255 255 255/.6);border-radius:24px;background:rgb(255 255 255/.85);backdrop-filter:blur(20px);-webkit-backdrop-filter:blur(20px);box-shadow:0 20px 50px rgb(0 0 0/.18)}` +
    `.tmf-di{position:relative;display:flex;align-items:center;justify-content:center;width:48px;height:48px;border:1px solid #f1f5f9;border-radius:16px;background:#fff;box-shadow:0 1px 2px rgb(0 0 0/.06);transition:transform .2s}.tmf-di:hover{transform:scale(1.1)}` +
    `.tmf-tip{position:absolute;top:50%;right:var(--tr);left:var(--tl);transform:translateY(-50%);padding:4px 8px;border-radius:6px;background:#0f172a;color:#fff;font-size:11px;font-weight:600;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .2s}.tmf-di:hover .tmf-tip,.tmf-di:focus-visible .tmf-tip{opacity:1}` +
    // Mẫu 6: Minimal Stack
    `.tmf-stack{display:flex;flex-direction:column;align-items:var(--al);gap:8px;margin-bottom:12px}` +
    `.tmf-pill{display:flex;align-items:center;gap:8px;padding:10px 16px;border:1px solid #f1f5f9;border-radius:16px;background:#fff;color:#334155;font-size:12px;font-weight:600;box-shadow:0 10px 15px -3px rgb(0 0 0/.14);transition:transform .2s}.tmf-pill:hover{transform:scale(1.05)}` +
    // Mẫu 7: ảnh đại diện
    `.tmf-human{width:64px;height:64px;background:transparent;box-shadow:none}.tmf-avimg{display:flex;align-items:center;justify-content:center;width:100%;height:100%;overflow:hidden;border:2px solid #fff;border-radius:9999px;background:var(--c);color:var(--t);box-shadow:0 10px 25px rgb(0 0 0/.28)}.tmf-avimg img{width:100%;height:100%;object-fit:cover}` +
    `.tmf-on{position:absolute;right:2px;bottom:2px;width:16px;height:16px;border:2px solid #fff;border-radius:9999px;background:#10b981}` +
    `@media (prefers-reduced-motion:reduce){.tmf *,.tmf *::before,.tmf *::after{animation:none!important;transition-duration:.01ms!important;transition-delay:0s!important}}`;
}
