import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { UPLOAD_DIR } from "./db";
import { findUsages, forgetMedia, recordMedia } from "./media";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const UPLOAD_NAME_RE = /^[a-f0-9]{24}\.(jpg|png|webp|gif|avif)$/;

export const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif", avif: "image/avif",
};

/** Nhận diện định dạng ảnh bằng chữ ký file (magic bytes), không tin phần mở rộng hay Content-Type do client gửi. */
function sniff(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
  if (buf.subarray(0, 4).toString("ascii") === "GIF8") return "gif";
  if (buf.subarray(4, 8).toString("ascii") === "ftyp" && /avif|avis/.test(buf.subarray(8, 16).toString("ascii"))) return "avif";
  return null;
}

export async function saveImage(file: File, opts?: { folder?: string }): Promise<{ url?: string; error?: string }> {
  if (!file || file.size === 0) return {};
  if (file.size > MAX_UPLOAD_BYTES) return { error: `Ảnh "${file.name}" vượt quá 5MB.` };
  const buf = Buffer.from(await file.arrayBuffer());
  const ext = sniff(buf);
  if (!ext) return { error: `"${file.name}" không phải ảnh JPG, PNG, WEBP, GIF hoặc AVIF hợp lệ.` };
  const name = `${crypto.randomBytes(12).toString("hex")}.${ext}`;
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOAD_DIR, name), buf);
  try { recordMedia(name, file.name, buf.length, opts?.folder); } catch { /* ảnh vẫn dùng được dù chưa ghi vào kho */ }
  return { url: `/uploads/${name}` };
}

/** Xóa tệp ảnh đã tải lên (chỉ nhận đường dẫn /uploads/<tên hợp lệ>) khi ảnh bị thay/gỡ để không để rác. */
export async function removeUpload(url: string): Promise<void> {
  const m = /^\/uploads\/([a-f0-9]{24}\.(?:jpg|png|webp|gif|avif))$/.exec(url);
  if (!m) return;
  // Ảnh có thể được chọn từ kho để dùng ở nhiều nơi: chỉ xóa tệp khi không còn nơi nào tham chiếu tới.
  try { if (findUsages(m[1]).length) return; } catch { /* không kiểm tra được thì giữ tệp cho an toàn */ return; }
  try { await fs.unlink(path.join(UPLOAD_DIR, m[1])); } catch { /* đã không còn */ }
  try { forgetMedia(m[1]); } catch { /* bỏ qua */ }
}
