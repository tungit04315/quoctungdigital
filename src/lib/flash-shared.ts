/**
 * Định dạng "thông báo chờ" (flash) do server action ghi vào cookie ngắn hạn để trình duyệt hiển thị thành popup,
 * kể cả khi action kết thúc bằng redirect. Dùng chung cho server (ghi) và client (đọc); không phụ thuộc API riêng của Node.
 * Giá trị cookie là JSON → UTF-8 → base64url, nên không bị lệch khi mã hóa lại và an toàn với tiếng Việt có dấu.
 */
export type FlashKind = "success" | "error" | "info" | "warning";
export interface FlashItem { id: string; k: FlashKind; t: string }

export const FLASH_COOKIE = "tm_flash";
const KINDS: readonly string[] = ["success", "error", "info", "warning"];

export function encodeFlash(items: FlashItem[]): string {
  const bytes = new TextEncoder().encode(JSON.stringify(items));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Đọc và kiểm tra lại dữ liệu (cookie có thể bị sửa tay): chỉ giữ mục đúng kiểu, tối đa 5 mục, nội dung ≤ 240 ký tự. */
export function decodeFlash(raw: string | undefined | null): FlashItem[] {
  if (!raw) return [];
  try {
    const b64 = raw.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const data: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!Array.isArray(data)) return [];
    const out: FlashItem[] = [];
    for (const x of data as Partial<FlashItem>[]) {
      if (x && typeof x.id === "string" && typeof x.t === "string" && typeof x.k === "string" && KINDS.includes(x.k) && x.t.trim()) {
        out.push({ id: x.id.slice(0, 40), k: x.k as FlashKind, t: x.t.slice(0, 240) });
      }
      if (out.length >= 5) break;
    }
    return out;
  } catch { return []; }
}

/** Lấy giá trị cookie thông báo từ chuỗi `document.cookie`. */
export function flashFromCookieString(cookie: string): FlashItem[] {
  for (const part of cookie.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === FLASH_COOKIE) return decodeFlash(part.slice(i + 1).trim());
  }
  return [];
}
