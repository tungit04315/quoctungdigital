import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { decodeFlash, encodeFlash, FLASH_COOKIE, type FlashKind } from "./flash-shared";

/**
 * Ghi một thông báo để trình duyệt hiển thị thành popup ngay sau khi server action hoàn tất (kể cả khi action chuyển hướng).
 * Chỉ gọi trong server action / route handler. Không bao giờ ném lỗi: thông báo hỏng không được làm hỏng thao tác chính.
 */
export async function flash(kind: FlashKind, text: string): Promise<void> {
  try {
    const jar = await cookies();
    const cur = decodeFlash(jar.get(FLASH_COOKIE)?.value);
    cur.push({ id: randomUUID().slice(0, 12), k: kind, t: text.slice(0, 200) });
    jar.set(FLASH_COOKIE, encodeFlash(cur.slice(-3)), { path: "/", maxAge: 120, sameSite: "lax", httpOnly: false });
  } catch { /* gọi ngoài ngữ cảnh request: bỏ qua */ }
}
