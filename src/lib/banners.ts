import { getDb } from "./db";
import type { BannerPosition } from "./banner-shared";

/** Banner / slide trang chủ. `image` rỗng với vị trí slide = slide chữ kiểu cũ (nền màu + tiêu đề + nút). */
export interface BannerFull {
  id: number; title: string; subtitle: string; cta_label: string; link: string; image: string; theme: string;
  sort: number; active: boolean; position: BannerPosition;
}
interface Row { id: number; title: string; subtitle: string; cta_label: string; link: string; image: string; theme: string; sort: number; active: number; position: string }
const toFull = (r: Row): BannerFull => ({ ...r, active: !!r.active, position: (["slide", "side1", "side2"].includes(r.position) ? r.position : "slide") as BannerPosition });

/** Danh sách cho khu quản trị: lọc theo vị trí và tìm theo tiêu đề / liên kết. */
export function listBannersAdmin(opts: { position?: string; q?: string } = {}): BannerFull[] {
  const where: string[] = []; const args: string[] = [];
  if (opts.position) { where.push("position = ?"); args.push(opts.position); }
  if (opts.q) {
    // Thoát %, _ và \ để tìm đúng ký tự người dùng gõ (không coi là ký tự đại diện).
    const like = `%${opts.q.replace(/[\\%_]/g, "\\$&")}%`;
    where.push("(title LIKE ? ESCAPE '\\' OR link LIKE ? ESCAPE '\\')"); args.push(like, like);
  }
  const sql = `SELECT * FROM banners ${where.length ? `WHERE ${where.join(" AND ")}` : ""} ORDER BY CASE position WHEN 'slide' THEN 0 WHEN 'side1' THEN 1 ELSE 2 END, sort, id`;
  return (getDb().prepare(sql).all(...args) as Row[]).map(toFull);
}

export function getBannerById(id: number): BannerFull | undefined {
  const r = getDb().prepare("SELECT * FROM banners WHERE id = ?").get(id) as Row | undefined;
  return r ? toFull(r) : undefined;
}

/** Banner đang hiển thị trên trang chủ: danh sách slide + 1 banner cho mỗi ô bên phải (ảnh có STT nhỏ nhất). */
export function getHomeBanners(): { slides: BannerFull[]; side1?: BannerFull; side2?: BannerFull } {
  const all = (getDb().prepare("SELECT * FROM banners WHERE active = 1 ORDER BY sort, id").all() as Row[]).map(toFull);
  return {
    slides: all.filter((b) => b.position === "slide"),
    side1: all.find((b) => b.position === "side1" && b.image),
    side2: all.find((b) => b.position === "side2" && b.image),
  };
}
