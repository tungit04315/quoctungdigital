import { getDb } from "./db";
import { looksLikeHtml, sanitizeHtml } from "./html";
import { LOCKED_PAGE_SLUG } from "./seo-shared";

export { LOCKED_PAGE_SLUG };

/** Trang nội dung (giới thiệu, chính sách…) với đầy đủ cột mở rộng. */
export interface PageFull {
  slug: string; title: string; content: string; updated_at: string;
  description: string; image: string; active: boolean; sort: number;
}

interface PageDbRow { slug: string; title: string; content: string; updated_at: string; description: string; image: string; active: number; sort: number }

const toFull = (r: PageDbRow): PageFull => ({ ...r, active: !!r.active });

export function getPageFull(slug: string): PageFull | undefined {
  const r = getDb().prepare("SELECT * FROM pages WHERE slug = ?").get(slug) as PageDbRow | undefined;
  return r ? toFull(r) : undefined;
}

/** Danh sách cho khu quản trị (có tìm kiếm theo tiêu đề / đường dẫn). */
export function listPagesAdmin(q = ""): PageFull[] {
  const like = `%${q.replace(/[\\%_]/g, "")}%`;
  const rows = (q
    ? getDb().prepare("SELECT * FROM pages WHERE title LIKE ? OR slug LIKE ? ORDER BY sort, rowid").all(like, like)
    : getDb().prepare("SELECT * FROM pages ORDER BY sort, rowid").all()) as PageDbRow[];
  return rows.map(toFull);
}

/** Các trang đang hiển thị (dùng cho chân trang, sitemap). */
export function listActivePages(): PageFull[] {
  return (getDb().prepare("SELECT * FROM pages WHERE active = 1 ORDER BY sort, rowid").all() as PageDbRow[]).map(toFull);
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/**
 * Nội dung cũ là văn bản đơn giản ("## " là tiêu đề, "1. " / "- " là danh sách) → HTML.
 * Chuỗi sinh ra đã được escape nên an toàn để hiển thị và để nạp vào trình soạn thảo.
 */
export function legacyToHtml(text: string): string {
  const blocks = text.replace(/\r/g, "").split(/\n{2,}/);
  const out: string[] = [];
  const render = (block: string) => {
    const lines = block.split("\n").map((l) => l.trimEnd()).filter(Boolean);
    if (lines.length === 0) return;
    if (lines[0].startsWith("## ")) {
      out.push(`<h2>${esc(lines[0].slice(3))}</h2>`);
      if (lines.length > 1) render(lines.slice(1).join("\n"));
      return;
    }
    if (lines.every((l) => /^\d+\.\s/.test(l))) { out.push(`<ol>${lines.map((l) => `<li>${esc(l.replace(/^\d+\.\s/, ""))}</li>`).join("")}</ol>`); return; }
    if (lines.every((l) => /^[-•]\s/.test(l))) { out.push(`<ul>${lines.map((l) => `<li>${esc(l.replace(/^[-•]\s/, ""))}</li>`).join("")}</ul>`); return; }
    out.push(`<p>${lines.map(esc).join("<br>")}</p>`);
  };
  for (const b of blocks) render(b);
  return out.join("");
}

/** HTML an toàn để hiển thị / soạn thảo, cho cả nội dung HTML mới lẫn văn bản cũ. */
export function pageBodyHtml(content: string): string {
  return looksLikeHtml(content) ? sanitizeHtml(content) : legacyToHtml(content);
}

/** Đường dẫn công khai của một trang nội dung. */
export const pagePath = (slug: string) => (slug === LOCKED_PAGE_SLUG ? "/gioi-thieu" : `/chinh-sach/${slug}`);
