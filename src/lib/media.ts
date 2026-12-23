import fs from "node:fs/promises";
import path from "node:path";
import { ensureMediaSchema, getDb as getRawDb, UPLOAD_DIR } from "./db";

const ready = new WeakSet<object>();
/** Kết nối DB đã đảm bảo có bảng kho ảnh (chỉ kiểm tra một lần cho mỗi kết nối). */
function getDb() {
  const d = getRawDb();
  if (!ready.has(d)) { ensureMediaSchema(d); ready.add(d); }
  return d;
}
const UPLOAD_NAME_RE = /^[a-f0-9]{24}\.(jpg|png|webp|gif|avif)$/;

/** Kho ảnh (chỉ chạy ở server): liệt kê, xóa ảnh và quản lý thư mục. Ảnh nằm phẳng trong thư mục upload; thư mục chỉ là nhãn trong DB. */

export interface MediaItem { name: string; url: string; originalName: string; folder: string; size: number; createdAt: string }
export interface MediaListing { items: MediaItem[]; total: number; page: number; pageSize: number; folders: { name: string; count: number }[]; rootCount: number }

export const MEDIA_PAGE_SIZE = 60;
const FOLDER_RE = /^[\p{L}\p{N}][\p{L}\p{N} _.-]{0,39}$/u;

type Row = { name: string; original_name: string; folder: string; size: number; created_at: string };
const toItem = (r: Row): MediaItem => ({ name: r.name, url: `/uploads/${r.name}`, originalName: r.original_name || r.name, folder: r.folder, size: r.size, createdAt: r.created_at });

export const validFolderName = (n: string) => FOLDER_RE.test(n.trim());
const likeEsc = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

export function listMedia(opts: { folder?: string; q?: string; page?: number }): MediaListing {
  const db = getDb();
  const folder = (opts.folder ?? "").trim();
  const q = (opts.q ?? "").trim().slice(0, 80);
  const page = Math.max(1, Math.floor(opts.page ?? 1));
  const where = ["folder = ?"];
  const args: (string | number)[] = [folder];
  if (q) { where.push("original_name LIKE ? ESCAPE '\\'"); args.push(`%${likeEsc(q)}%`); }
  const w = where.join(" AND ");
  const total = (db.prepare(`SELECT COUNT(*) AS n FROM media WHERE ${w}`).get(...args) as { n: number }).n;
  const rows = db.prepare(`SELECT name, original_name, folder, size, created_at FROM media WHERE ${w} ORDER BY created_at DESC, name LIMIT ? OFFSET ?`).all(...args, MEDIA_PAGE_SIZE, (page - 1) * MEDIA_PAGE_SIZE) as Row[];
  const folders = db.prepare("SELECT f.name AS name, (SELECT COUNT(*) FROM media m WHERE m.folder = f.name) AS count FROM media_folders f ORDER BY f.name COLLATE NOCASE").all() as { name: string; count: number }[];
  const rootCount = (db.prepare("SELECT COUNT(*) AS n FROM media WHERE folder = ''").get() as { n: number }).n;
  return { items: rows.map(toItem), total, page, pageSize: MEDIA_PAGE_SIZE, folders, rootCount };
}

/** Ghi nhận ảnh vừa lưu vào kho (gọi từ saveImage). */
export function recordMedia(name: string, originalName: string, size: number, folder = ""): void {
  const f = folder && validFolderName(folder) && getDb().prepare("SELECT 1 FROM media_folders WHERE name = ?").get(folder.trim()) ? folder.trim() : "";
  const clean = path.basename(String(originalName || "")).replace(/[\u0000-\u001f<>"]/g, "").trim().slice(0, 120) || name;
  getDb().prepare("INSERT OR REPLACE INTO media (name, original_name, folder, size) VALUES (?, ?, ?, ?)").run(name, clean, f, size);
}

export function forgetMedia(name: string): void {
  getDb().prepare("DELETE FROM media WHERE name = ?").run(name);
}

/**
 * Tìm nơi đang dùng ảnh: quét mọi cột văn bản của mọi bảng (trừ kho ảnh và nhật ký truy cập).
 * Dùng cho cả nút xóa trong kho ảnh lẫn removeUpload, để một ảnh dùng chung không bị xóa khi gỡ khỏi một chỗ.
 */
export function findUsages(name: string): string[] {
  if (!UPLOAD_NAME_RE.test(name)) return [];
  const db = getDb();
  const out: string[] = [];
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT IN ('media', 'media_folders', 'page_views')").all() as { name: string }[];
  for (const t of tables) {
    const cols = (db.prepare(`PRAGMA table_info("${t.name}")`).all() as { name: string; type: string }[]).filter((c) => /TEXT|CHAR|CLOB|^$/i.test(c.type));
    for (const c of cols) {
      const hit = db.prepare(`SELECT 1 FROM "${t.name}" WHERE "${c.name}" LIKE ? ESCAPE '\\' LIMIT 1`).get(`%/uploads/${likeEsc(name)}%`);
      if (hit) out.push(`${t.name}.${c.name}`);
    }
  }
  return out;
}

export type DeleteResult = { ok: true } | { ok: false; error: string; inUse?: string[] };

/** Xóa ảnh khỏi kho. Từ chối nếu ảnh còn được dùng ở đâu đó để không làm vỡ trang đang hiển thị. */
export async function deleteMedia(name: string): Promise<DeleteResult> {
  if (!UPLOAD_NAME_RE.test(name)) return { ok: false, error: "Tên tệp không hợp lệ." };
  const used = findUsages(name);
  if (used.length) return { ok: false, error: "Ảnh đang được dùng trong nội dung website nên chưa thể xóa. Hãy gỡ ảnh khỏi nội dung trước.", inUse: used };
  try { await fs.unlink(path.join(UPLOAD_DIR, name)); } catch { /* tệp đã mất: vẫn dọn bản ghi */ }
  forgetMedia(name);
  return { ok: true };
}

export function createFolder(raw: string): { ok: true; name: string } | { ok: false; error: string } {
  const name = raw.trim();
  if (!validFolderName(name)) return { ok: false, error: "Tên thư mục dài tối đa 40 ký tự, chỉ gồm chữ, số, khoảng trắng, dấu gạch ngang, gạch dưới hoặc dấu chấm." };
  const db = getDb();
  if (db.prepare("SELECT 1 FROM media_folders WHERE name = ? COLLATE NOCASE").get(name)) return { ok: false, error: "Thư mục này đã tồn tại." };
  if ((db.prepare("SELECT COUNT(*) AS n FROM media_folders").get() as { n: number }).n >= 100) return { ok: false, error: "Đã đạt tối đa 100 thư mục." };
  db.prepare("INSERT INTO media_folders (name) VALUES (?)").run(name);
  return { ok: true, name };
}

export function deleteFolder(name: string): { ok: true } | { ok: false; error: string } {
  const db = getDb();
  if (!db.prepare("SELECT 1 FROM media_folders WHERE name = ?").get(name)) return { ok: false, error: "Không tìm thấy thư mục." };
  if (db.prepare("SELECT 1 FROM media WHERE folder = ? LIMIT 1").get(name)) return { ok: false, error: "Thư mục còn ảnh. Hãy xóa hoặc chuyển hết ảnh trước khi xóa thư mục." };
  db.prepare("DELETE FROM media_folders WHERE name = ?").run(name);
  return { ok: true };
}
