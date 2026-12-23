"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { digits, getSocial, normHex, safeUrl, SOCIAL_TYPES, writeSetting, type SocialItem, type Spacing } from "@/lib/settings";
import { isFxEffect, parseFaClass, SOCIAL_IMAGE_RE } from "@/lib/social-shared";
import { removeUpload, saveImage } from "@/lib/uploads";
import type { CfgState } from "./settings-actions";

const str = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const on = (fd: FormData, k: string) => fd.get(k) === "on";
const int = (fd: FormData, k: string) => { const n = Math.round(Number(fd.get(k))); return Number.isFinite(n) ? Math.min(Math.max(n, 0), 2000) : 0; };
const spacing = (fd: FormData, p: string): Spacing => ({ on: on(fd, `${p}_on`), left: int(fd, `${p}_left`), right: int(fd, `${p}_right`), bottom: int(fd, `${p}_bottom`) });
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const AVATAR_MAX = 2 * 1024 * 1024;
const ICON_MAX = 1024 * 1024;

/** Lưu cấu hình nút mạng xã hội (mẫu 1-7, hiệu ứng thu hút, nội dung hộp thoại, ảnh đại diện, danh sách liên kết). */
export async function saveSocialSettings(_p: CfgState, fd: FormData): Promise<CfgState> {
  await requireAdmin();
  const cur = getSocial();
  const fe: Record<string, string> = {};

  // Danh sách liên kết (mỗi dòng: kênh, liên kết, nhãn, mã Font Awesome, ảnh biểu tượng; các trường khớp nhau theo chỉ số dòng)
  const types = fd.getAll("item_type").map(String);
  const urls = fd.getAll("item_url").map((x) => String(x).trim());
  const labels = fd.getAll("item_label").map((x) => String(x).replace(/\s+/g, " ").trim().slice(0, 30));
  const fas = fd.getAll("item_fa").map(String);
  const imgFiles = fd.getAll("item_image");
  const imgCurs = fd.getAll("item_image_cur").map((x) => String(x).trim());
  const items: SocialItem[] = [];
  const uploaded: string[] = []; // ảnh vừa tải lên: xóa lại nếu lưu không thành công
  for (let i = 0; i < types.length; i++) {
    const t = types[i];
    const u = urls[i] ?? "";
    if (!u || !SOCIAL_TYPES[t]) continue;
    let ok: boolean; let value: string;
    if (t === "email") { ok = EMAIL_RE.test(u); value = u; }
    else if (t === "phone") { ok = /^\+?[\d\s.\-()]{8,20}$/.test(u) && digits(u).length >= 8; value = u.slice(0, 20); }
    else { value = safeUrl(u); ok = !!value; }
    if (!ok) { fe[`item_${i}`] = t === "email" ? "Email không hợp lệ." : t === "phone" ? "Số điện thoại không hợp lệ." : "Liên kết không hợp lệ (cần http(s)://)."; continue; }

    const fa = parseFaClass(fas[i] ?? "");
    if (fa === null) fe[`item_fa_${i}`] = "Mã Font Awesome không hợp lệ. Ví dụ: fa-brands fa-facebook";

    // Ảnh biểu tượng: tệp mới thay ảnh cũ; không chọn tệp thì giữ ảnh đang có (nếu còn hợp lệ)
    let image = SOCIAL_IMAGE_RE.test(imgCurs[i] ?? "") ? imgCurs[i] : "";
    const f = imgFiles[i];
    if (f instanceof File && f.size > 0) {
      if (f.size > ICON_MAX) fe[`item_img_${i}`] = "Ảnh biểu tượng vượt quá 1MB.";
      else {
        const r = await saveImage(f);
        if (r.error || !r.url) fe[`item_img_${i}`] = r.error ?? "Không lưu được ảnh.";
        else { image = r.url; uploaded.push(r.url); }
      }
    }
    items.push({ type: t, url: value, ...(labels[i] ? { label: labels[i] } : {}), ...(image ? { image } : {}), ...(fa ? { fa } : {}) });
  }
  if (items.length > 8) fe.items = "Tối đa 8 liên kết.";
  if (on(fd, "enabled") && items.length === 0 && Object.keys(fe).length === 0) fe.items = "Thêm ít nhất một liên kết (hoặc tắt hiển thị).";

  // Nội dung hộp thoại; ô không có trong biểu mẫu thì giữ giá trị đang lưu
  const text = (k: keyof typeof cur & string, max: number) => (fd.has(k) ? str(fd, k, max) : String(cur[k as keyof typeof cur] ?? ""));
  const ctaUrlRaw = fd.has("ctaUrl") ? String(fd.get("ctaUrl") ?? "").trim().slice(0, 400) : cur.ctaUrl;
  const ctaUrl = ctaUrlRaw ? safeUrl(ctaUrlRaw) : "";
  if (ctaUrlRaw && !ctaUrl) fe.ctaUrl = "Liên kết không hợp lệ (cần http(s)://).";

  // Ảnh đại diện: tải ảnh mới trước, ghi cấu hình rồi mới xóa ảnh cũ
  let avatar = cur.avatar; let drop = "";
  const file = fd.get("avatar");
  if (file instanceof File && file.size > 0) {
    if (file.size > AVATAR_MAX) fe.avatar = "Ảnh vượt quá 2MB.";
    else {
      const r = await saveImage(file);
      if (r.error) fe.avatar = r.error; else { avatar = r.url!; drop = cur.avatar; }
    }
  } else if (on(fd, "avatar_remove") && cur.avatar) { avatar = ""; drop = cur.avatar; }

  if (Object.keys(fe).length) {
    for (const u of uploaded) await removeUpload(u);
    if (avatar !== cur.avatar) await removeUpload(avatar);
    return { error: "Vui lòng kiểm tra lại các trường báo lỗi.", fieldErrors: fe };
  }

  const tpl = Number(fd.get("template"));
  const effect = String(fd.get("effect") ?? "");
  writeSetting("social", {
    enabled: on(fd, "enabled"),
    template: Number.isInteger(tpl) && tpl >= 1 && tpl <= 7 ? tpl : cur.template,
    bg: normHex(str(fd, "bg", 9), "#0068ff"), textColor: normHex(str(fd, "textColor", 9), "#ffffff"),
    desktop: spacing(fd, "desktop"), mobile: spacing(fd, "mobile"), items,
    effect: isFxEffect(effect) ? effect : cur.effect, defaultOpen: on(fd, "defaultOpen"), showBadge: on(fd, "showBadge"),
    itemMode: ["brand", "main", "custom"].includes(str(fd, "itemMode", 10)) ? str(fd, "itemMode", 10) : cur.itemMode,
    itemBg: fd.has("itemBg") ? normHex(str(fd, "itemBg", 9), cur.itemBg) : cur.itemBg,
    itemText: fd.has("itemText") ? normHex(str(fd, "itemText", 9), cur.itemText) : cur.itemText,
    title: text("title", 60), subtitle: text("subtitle", 80), message: text("message", 200), ctaLabel: text("ctaLabel", 40), ctaUrl, avatar,
  });
  if (drop) await removeUpload(drop);
  const kept = new Set(items.map((i) => i.image).filter(Boolean));
  for (const old of cur.items) if (old.image && !kept.has(old.image)) await removeUpload(old.image); // removeUpload tự bỏ qua nếu ảnh còn nơi khác dùng
  revalidatePath("/", "layout");
  revalidatePath("/admin", "layout");
  return { ok: true, message: "Đã lưu cấu hình nút mạng xã hội." };
}
