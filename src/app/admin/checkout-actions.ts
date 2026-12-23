"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { savePayments, saveShipping } from "@/lib/checkout-settings";
import { areaLabel, normalizePayments, normalizeShipping, validAreaToken, validPaymentId, type PaymentMethodCfg, type ShipRule } from "@/lib/checkout-shared";

export interface CfgState { ok?: boolean; error?: string; message?: string; fieldErrors?: Record<string, string> }

const text = (fd: FormData, k: string, max: number) => String(fd.get(k) ?? "").trim().slice(0, max);
const on = (fd: FormData, k: string) => fd.get(k) === "on";
const MAX_MONEY = 50_000_000;
const RULE_ID_RE = /^[a-z0-9-]{1,24}$/;

/** Đọc số tiền (chấp nhận "30.000", "30,000", "30000"). Trả null nếu trống hoặc không hợp lệ. */
function money(fd: FormData, k: string): number | null {
  const raw = text(fd, k, 20);
  if (!raw || !/^[\d.,\s]+$/.test(raw)) return null;
  const n = Number(raw.replace(/[^\d]/g, ""));
  return Number.isFinite(n) && n <= MAX_MONEY ? n : null;
}

const refresh = () => { revalidatePath("/gio-hang"); revalidatePath("/admin", "layout"); };

/* ---------- Giao hàng & phí ship ---------- */
export async function saveShippingConfig(_p: CfgState, fd: FormData): Promise<CfgState> {
  await requireAdmin();
  const fe: Record<string, string> = {};

  const pickupEnabled = on(fd, "pickup_enabled");
  const deliveryEnabled = on(fd, "delivery_enabled");
  const pickupLabel = text(fd, "pickup_label", 80);
  const deliveryLabel = text(fd, "delivery_label", 80);
  if (!pickupLabel) fe.pickup_label = "Vui lòng nhập tên phương thức.";
  if (!deliveryLabel) fe.delivery_label = "Vui lòng nhập tên phương thức.";

  const defaultFee = money(fd, "default_fee");
  if (defaultFee === null) fe.default_fee = `Nhập phí hợp lệ (0 nếu miễn phí, tối đa ${MAX_MONEY.toLocaleString("vi-VN")}).`;
  let freeThreshold = 0;
  if (text(fd, "free_threshold", 20)) {
    const f = money(fd, "free_threshold");
    if (f === null) fe.free_threshold = "Nhập số tiền hợp lệ hoặc để trống nếu không miễn phí giao hàng.";
    else freeThreshold = f;
  }

  const rules: ShipRule[] = [];
  const owner = new Map<string, string>();
  const ids = [...new Set(fd.getAll("rule_id").map(String).filter((id) => RULE_ID_RE.test(id)))].slice(0, 100);
  for (const id of ids) {
    const name = text(fd, `rule_name_${id}`, 80);
    const fee = money(fd, `rule_fee_${id}`);
    const areas = [...new Set(text(fd, `rule_areas_${id}`, 8000).split(",").map((t) => t.trim()).filter(Boolean))];
    if (!name) fe[`rule_name_${id}`] = "Vui lòng đặt tên quy tắc.";
    if (fee === null) fe[`rule_fee_${id}`] = "Nhập phí (0 nếu miễn phí).";
    if (areas.length === 0) fe[`rule_areas_${id}`] = "Chọn ít nhất một khu vực.";
    else if (areas.some((t) => !validAreaToken(t))) fe[`rule_areas_${id}`] = "Có khu vực không hợp lệ, hãy xóa và chọn lại.";
    else {
      for (const t of areas) {
        const other = owner.get(t);
        if (other) { fe[`rule_areas_${id}`] = `"${areaLabel(t)}" đã nằm trong quy tắc "${other}". Mỗi khu vực chỉ thuộc một quy tắc.`; break; }
      }
      for (const t of areas) owner.set(t, name || id);
    }
    rules.push({ id, name, fee: fee ?? 0, note: text(fd, `rule_note_${id}`, 120), areas });
  }

  if (!pickupEnabled && !deliveryEnabled) return { error: "Cần bật ít nhất một phương thức giao hàng, nếu không khách sẽ không đặt được hàng." };
  if (Object.keys(fe).length) return { error: "Vui lòng kiểm tra lại các trường báo lỗi.", fieldErrors: fe };

  saveShipping(normalizeShipping({
    pickup: { enabled: pickupEnabled, label: pickupLabel, note: text(fd, "pickup_note", 120) },
    delivery: { enabled: deliveryEnabled, label: deliveryLabel, note: text(fd, "delivery_note", 160), allowOthers: on(fd, "allow_others"), defaultFee, defaultNote: text(fd, "default_note", 120), rules },
    freeThreshold,
  }));
  refresh();
  return { ok: true, message: "Đã lưu cấu hình giao hàng và phí ship." };
}

/* ---------- Phương thức thanh toán ---------- */
export async function savePaymentConfig(_p: CfgState, fd: FormData): Promise<CfgState> {
  await requireAdmin();
  const fe: Record<string, string> = {};
  const ids = fd.getAll("pm_id").map(String);
  if (ids.length === 0) return { error: "Cần có ít nhất một phương thức thanh toán." };
  if (ids.length > 12) return { error: "Tối đa 12 phương thức thanh toán." };
  if (new Set(ids).size !== ids.length || ids.some((id) => !validPaymentId(id))) return { error: "Dữ liệu không hợp lệ. Vui lòng tải lại trang." };

  const list: PaymentMethodCfg[] = ids.map((id) => {
    const label = text(fd, `pm_label_${id}`, 80);
    if (!label) fe[`pm_label_${id}`] = "Vui lòng nhập tên phương thức.";
    // Nội dung HTML được lọc an toàn lại trong normalizePayments (không tin dữ liệu từ trình duyệt).
    return { id, label, enabled: on(fd, `pm_enabled_${id}`), content: String(fd.get(`pm_content_${id}`) ?? "").slice(0, 20000) };
  });
  if (Object.keys(fe).length) return { error: "Vui lòng kiểm tra lại các trường báo lỗi.", fieldErrors: fe };
  if (!list.some((p) => p.enabled)) return { error: "Cần bật ít nhất một phương thức thanh toán." };

  savePayments(normalizePayments(list));
  refresh();
  return { ok: true, message: "Đã lưu phương thức thanh toán." };
}
