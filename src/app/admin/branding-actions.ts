"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { sanitizeHtml } from "@/lib/html";
import { removeUpload, saveImage } from "@/lib/uploads";
import { DEFAULT_COPYRIGHT, getBranding, writeSetting } from "@/lib/settings";
import { stripHtml } from "@/lib/seo-shared";
import type { ContentState } from "./content-actions";

const has = (fd: FormData, k: string) => fd.get(k) === "on" || fd.get(k) === "1" || fd.get(k) === "true";

interface Staged { url: string; drop: string; error?: string }

/** Chuẩn bị ảnh mới (tải lên nhưng chưa xóa ảnh cũ) để lỗi giữa chừng không làm mất ảnh đang dùng. */
async function stage(fd: FormData, field: string, cur: string, maxBytes: number): Promise<Staged> {
  const f = fd.get(field);
  if (f instanceof File && f.size > 0) {
    if (f.size > maxBytes) return { url: cur, drop: "", error: `Ảnh vượt quá ${maxBytes >= 1048576 ? `${Math.round(maxBytes / 1048576)}MB` : `${Math.round(maxBytes / 1024)}KB`}.` };
    const r = await saveImage(f);
    if (r.error) return { url: cur, drop: "", error: r.error };
    return { url: r.url!, drop: cur };
  }
  if (has(fd, `${field}_remove`) && cur) return { url: "", drop: cur };
  return { url: cur, drop: "" };
}

export async function saveBranding(_p: ContentState, fd: FormData): Promise<ContentState> {
  await requireAdmin();
  const cur = getBranding();

  const logo = await stage(fd, "logo", cur.logo, 2 * 1024 * 1024);
  const favicon = await stage(fd, "favicon", cur.favicon, 1024 * 1024);
  const fe: Record<string, string> = {};
  if (logo.error) fe.logo = logo.error;
  if (favicon.error) fe.favicon = favicon.error;

  let footerHtml = sanitizeHtml(String(fd.get("footerHtml") ?? "").slice(0, 60_000));
  // Chỉ còn đoạn trống (không chữ, không ảnh) thì coi như để trống → dùng nội dung chân trang mặc định.
  if (!/<img\b/i.test(footerHtml) && !stripHtml(footerHtml)) footerHtml = "";
  const copyright = String(fd.get("copyright") ?? "").replace(/\s+/g, " ").trim().slice(0, 300) || DEFAULT_COPYRIGHT;

  if (Object.keys(fe).length) {
    // Dọn ảnh vừa tải lên của trường còn lại vì lần lưu này bị hủy.
    if (logo.url !== cur.logo) await removeUpload(logo.url);
    if (favicon.url !== cur.favicon) await removeUpload(favicon.url);
    return { error: "Vui lòng kiểm tra lại các trường báo lỗi.", fieldErrors: fe };
  }

  writeSetting("branding", { logo: logo.url, favicon: favicon.url, footerHtml, copyright });
  if (logo.drop) await removeUpload(logo.drop);
  if (favicon.drop) await removeUpload(favicon.drop);
  revalidatePath("/", "layout");
  return { ok: true, message: "Đã lưu logo, favicon và nội dung footer." };
}
