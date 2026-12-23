"use server";

import { flash } from "@/lib/flash";
import { revalidatePath } from "next/cache";
import { clientKey, requireAdmin } from "@/lib/auth";
import { parseFirewall, resetFirewallCache } from "@/lib/firewall";
import { getCompany, getHotline, getPopup, getSocial, mapEmbedSrc, gscToken, normHex, safeUrl, SOCIAL_TYPES, writeSetting, type Spacing } from "@/lib/settings";
import { removeUpload, saveImage } from "@/lib/uploads";
import { isValidVnPhone } from "@/lib/format";

export interface CfgState { ok?: boolean; error?: string; message?: string; fieldErrors?: Record<string, string> }

const s = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);
const on = (fd: FormData, k: string) => fd.get(k) === "on";
const int = (fd: FormData, k: string, fallback = 0) => { const n = Math.round(Number(fd.get(k))); return Number.isFinite(n) ? Math.min(Math.max(n, 0), 2000) : fallback; };
const spacing = (fd: FormData, p: string): Spacing => ({ on: on(fd, `${p}_on`), left: int(fd, `${p}_left`), right: int(fd, `${p}_right`), bottom: int(fd, `${p}_bottom`) });
const fileOf = (fd: FormData, k: string): File | null => { const f = fd.get(k); return f instanceof File && f.size > 0 ? f : null; };
const done = (message: string): CfgState => ({ ok: true, message });
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const refresh = () => { revalidatePath("/", "layout"); revalidatePath("/admin", "layout"); };

/** Tải ảnh mới (nếu có) và dọn ảnh cũ khi thay/gỡ. */
async function resolveImage(fd: FormData, field: string, current: string, maxBytes = 5 * 1024 * 1024): Promise<{ url: string; error?: string }> {
  const file = fileOf(fd, field);
  if (file) {
    if (file.size > maxBytes) return { url: current, error: `Ảnh vượt quá ${Math.round(maxBytes / 1024)}KB cho phép.` };
    const r = await saveImage(file);
    if (r.error) return { url: current, error: r.error };
    if (current) await removeUpload(current);
    return { url: r.url! };
  }
  if (on(fd, `${field}_remove`) && current) { await removeUpload(current); return { url: "" }; }
  return { url: current };
}

/* ---------- Cấu hình chung ---------- */
export async function saveCompany(_p: CfgState, fd: FormData): Promise<CfgState> {
  const admin = await requireAdmin();
  const v = {
    name: s(fd, "name", 150), address: s(fd, "address", 300), email: s(fd, "email", 120), hotline: s(fd, "hotline", 40), phone: s(fd, "phone", 40),
    phone1: s(fd, "phone1", 40), zalo: s(fd, "zalo", 300), website: s(fd, "website", 300), fanpage: s(fd, "fanpage", 300),
    mapCoords: s(fd, "mapCoords", 60), mapLink: s(fd, "mapLink", 400), workingHours: s(fd, "workingHours", 120),
    mapIframe: s(fd, "mapIframe", 4000), analytics: s(fd, "analytics", 20000), searchConsole: s(fd, "searchConsole", 2000),
    headJs: s(fd, "headJs", 20000), bodyJs: s(fd, "bodyJs", 20000), firewall: String(fd.get("firewall") ?? "").trim().slice(0, 4000),
  };
  const fe: Record<string, string> = {};
  if (v.name.length < 2) fe.name = "Vui lòng nhập tiêu đề / tên công ty.";
  if (v.email && !EMAIL_RE.test(v.email)) fe.email = "Email không hợp lệ.";
  for (const k of ["hotline", "phone", "phone1"] as const) if (v[k] && !isValidVnPhone(v[k]) && !/^[\d.\s-]{8,}$/.test(v[k])) fe[k] = "Số điện thoại không hợp lệ.";
  for (const k of ["website", "fanpage", "mapLink"] as const) if (v[k] && !safeUrl(v[k])) fe[k] = "Phải là đường dẫn http(s):// hợp lệ.";
  if (v.zalo && !safeUrl(v.zalo)) fe.zalo = "Nhập liên kết Zalo (ví dụ https://zalo.me/số-điện-thoại).";
  if (v.mapCoords && !/^-?\d{1,3}(\.\d+)?\s*,\s*-?\d{1,3}(\.\d+)?$/.test(v.mapCoords)) fe.mapCoords = "Tọa độ dạng: vĩ độ,kinh độ (ví dụ 10.8,106.6).";
  if (v.mapIframe && !mapEmbedSrc(v.mapIframe)) fe.mapIframe = "Mã nhúng phải là iframe Google Maps (src bắt đầu bằng https://www.google.com/maps/embed).";
  if (v.searchConsole && !gscToken(v.searchConsole)) fe.searchConsole = "Cần thẻ <meta name=\"google-site-verification\" content=\"...\" />.";
  const fw = parseFirewall(v.firewall || '{"firewall": false}');
  if (fw.error) fe.firewall = fw.error;
  else if (fw.cfg?.firewall) {
    const myIp = await clientKey();
    if (fw.cfg.ip_deny.split(",").map((x) => x.trim()).includes(myIp)) fe.firewall = `ip_deny đang chứa IP của chính bạn (${myIp}); từ chối lưu để tránh tự khóa.`;
  }
  if (Object.keys(fe).length) return { error: "Vui lòng kiểm tra lại các trường báo lỗi.", fieldErrors: fe };
  writeSetting("company", { ...v, firewall: v.firewall || getCompany().firewall });
  resetFirewallCache();
  void admin;
  refresh();
  return done("Đã lưu cấu hình chung.");
}

/* ---------- Popup ---------- */
export async function savePopup(_p: CfgState, fd: FormData): Promise<CfgState> {
  await requireAdmin();
  const cur = getPopup();
  const fe: Record<string, string> = {};
  const link = s(fd, "link", 500);
  if (link && !safeUrl(link)) fe.link = "Liên kết phải bắt đầu bằng http(s):// hoặc /.";
  const title = s(fd, "title", 200);
  const enabled = on(fd, "enabled");
  const img = await resolveImage(fd, "image", cur.image);
  if (img.error) fe.image = img.error;
  if (enabled && !img.url && !title) fe.title = "Cần có tiêu đề hoặc hình ảnh để bật hiển thị popup.";
  if (Object.keys(fe).length) return { error: "Vui lòng kiểm tra lại thông tin popup.", fieldErrors: fe };
  writeSetting("popup", { enabled, repeat: on(fd, "repeat"), title, content: s(fd, "content", 2000), link, image: img.url });
  refresh();
  return done("Đã lưu cấu hình popup.");
}

/* ---------- Nút hotline ---------- */
export async function saveHotline(_p: CfgState, fd: FormData): Promise<CfgState> {
  await requireAdmin();
  const cur = getHotline();
  const phones = s(fd, "phones", 300);
  const fe: Record<string, string> = {};
  if (on(fd, "enabled") && !phones) fe.phones = "Nhập ít nhất một số điện thoại (hoặc tắt hiển thị).";
  const img = await resolveImage(fd, "image", cur.image);
  if (img.error) fe.image = img.error;
  if (Object.keys(fe).length) return { error: "Vui lòng kiểm tra lại thông tin.", fieldErrors: fe };
  const t = Number(fd.get("template"));
  writeSetting("hotline", {
    enabled: on(fd, "enabled"), template: t === 2 || t === 3 ? t : 1,
    bgIcon: normHex(s(fd, "bgIcon", 9), "#2563eb"), bgHotline: normHex(s(fd, "bgHotline", 9), "#2563eb"), textColor: normHex(s(fd, "textColor", 9), "#ffffff"),
    desktop: spacing(fd, "desktop"), mobile: spacing(fd, "mobile"), image: img.url, title: s(fd, "title", 60) || "Hotline", phones,
  });
  refresh();
  return done("Đã lưu cấu hình nút hotline.");
}

/* ---------- Nút mạng xã hội ---------- */
export async function saveSocial(_p: CfgState, fd: FormData): Promise<CfgState> {
  await requireAdmin();
  void getSocial();
  const types = fd.getAll("item_type").map(String); const urls = fd.getAll("item_url").map((x) => String(x).trim());
  const items: { type: string; url: string }[] = []; const fe: Record<string, string> = {};
  types.forEach((t, i) => {
    const u = urls[i] ?? "";
    if (!u) return;
    if (!SOCIAL_TYPES[t]) return;
    const ok = t === "email" ? EMAIL_RE.test(u) : !!safeUrl(u);
    if (!ok) fe[`item_${i}`] = t === "email" ? "Email không hợp lệ." : "Liên kết không hợp lệ (cần http(s)://).";
    else items.push({ type: t, url: t === "email" ? u : safeUrl(u) });
  });
  if (items.length > 8) fe.items = "Tối đa 8 liên kết.";
  if (on(fd, "enabled") && items.length === 0 && Object.keys(fe).length === 0) fe.items = "Thêm ít nhất một liên kết (hoặc tắt hiển thị).";
  if (Object.keys(fe).length) return { error: "Vui lòng kiểm tra lại danh sách liên kết.", fieldErrors: fe };
  const t = Number(fd.get("template"));
  writeSetting("social", {
    enabled: on(fd, "enabled"), template: t === 2 ? 2 : 1, bg: normHex(s(fd, "bg", 9), "#0068ff"), textColor: normHex(s(fd, "textColor", 9), "#ffffff"),
    desktop: spacing(fd, "desktop"), mobile: spacing(fd, "mobile"), items,
  });
  refresh();
  return done("Đã lưu cấu hình nút mạng xã hội.");
}

/* ---------- Xóa cache ---------- */
export async function clearCache(): Promise<void> {
  await requireAdmin();
  resetFirewallCache();
  revalidatePath("/", "layout");
  await flash("success", "Đã xóa bộ nhớ đệm. Website sẽ tải lại dữ liệu mới nhất.");
}
