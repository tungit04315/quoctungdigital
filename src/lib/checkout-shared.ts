import { FREE_SHIPPING_THRESHOLD, PAYMENT_METHODS, SHIPPING_METHODS } from "./config";
import { sanitizeHtml } from "./html";
import { GEO, getDistrict, getProvince } from "./vn-geo";

/**
 * Cấu hình giao hàng / thanh toán dùng chung cho server và trình duyệt (không import database).
 * - Server là nơi QUYẾT ĐỊNH phí giao hàng khi đặt đơn; trình duyệt chỉ dùng cùng hàm này để xem trước.
 * - Dữ liệu lưu trong bảng site_settings (khóa "shipping" và "payment"); chưa cấu hình thì dùng mặc định bên dưới.
 */

/* ===================== Giao hàng ===================== */

export const SHIP_PICKUP_ID = "store";
export const SHIP_DELIVERY_ID = "delivery";

/** Khu vực áp dụng: "P79" = cả tỉnh/thành mã 79; "D761" = riêng quận/huyện mã 761. Quy tắc theo quận/huyện được ưu tiên hơn theo tỉnh/thành. */
export interface ShipRule { id: string; name: string; fee: number; note: string; areas: string[] }

export interface ShippingCfg {
  pickup: { enabled: boolean; label: string; note: string };
  delivery: {
    enabled: boolean; label: string; note: string;
    /** Cho phép giao tới khu vực chưa có quy tắc (dùng phí mặc định). Tắt = chỉ giao các khu vực có quy tắc. */
    allowOthers: boolean; defaultFee: number; defaultNote: string; rules: ShipRule[];
  };
  /** Đơn từ mức này trở lên được miễn phí giao tận nơi; 0 = không áp dụng. */
  freeThreshold: number;
}

const MAX_FEE = 50_000_000;
const MAX_RULES = 100;

export function defaultShipping(): ShippingCfg {
  const store = SHIPPING_METHODS.find((m) => m.id === "store");
  const hcm = SHIPPING_METHODS.find((m) => m.id === "hcm");
  const national = SHIPPING_METHODS.find((m) => m.id === "national");
  return {
    pickup: { enabled: true, label: store?.label ?? "Nhận tại cửa hàng", note: store?.note ?? "Miễn phí, nhận hàng sau khi được xác nhận" },
    delivery: {
      enabled: true, label: "Giao tận nơi", note: "Phí giao hàng tính theo tỉnh/thành và quận/huyện nhận hàng",
      allowOthers: true, defaultFee: national?.fee ?? 40000, defaultNote: national?.note ?? "Dự kiến 2–5 ngày làm việc",
      // Giữ đúng mức phí cũ: TP.HCM 30.000đ, các tỉnh/thành còn lại 40.000đ.
      rules: [{ id: "r-hcm", name: "TP. Hồ Chí Minh", fee: hcm?.fee ?? 30000, note: hcm?.note ?? "Dự kiến trong ngày hoặc ngày kế tiếp", areas: ["P79"] }],
    },
    freeThreshold: FREE_SHIPPING_THRESHOLD,
  };
}

/* ---- Tra cứu khu vực ---- */
let districtProvince: Map<string, string> | null = null;
function provinceOfDistrict(districtCode: string): string | undefined {
  if (!districtProvince) {
    districtProvince = new Map();
    for (const p of GEO) for (const d of p[2]) districtProvince.set(d[0], p[0]);
  }
  return districtProvince.get(districtCode);
}

export const provinceToken = (code: string) => `P${code}`;
export const districtToken = (code: string) => `D${code}`;

export function validAreaToken(t: string): boolean {
  const m = /^([PD])(\d{2,3})$/.exec(t);
  if (!m) return false;
  return m[1] === "P" ? !!getProvince(m[2]) : provinceOfDistrict(m[2]) !== undefined;
}

/** Tên hiển thị của một khu vực, ví dụ "Cả Thành phố Hồ Chí Minh" hoặc "Quận 12 · Thành phố Hồ Chí Minh". */
export function areaLabel(token: string): string {
  const code = token.slice(1);
  if (token[0] === "P") return `Cả ${getProvince(code)?.[1] ?? code}`;
  const pc = provinceOfDistrict(code);
  const d = pc ? getDistrict(pc, code) : undefined;
  return d ? `${d[1]} · ${getProvince(pc!)?.[1] ?? ""}` : code;
}

/* ---- Chuẩn hóa (dùng khi đọc từ DB và khi lưu) ---- */
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v: unknown, max: number, fallback: string) => (typeof v === "string" ? v.trim().slice(0, max) : fallback);
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);
function money(v: unknown, fallback: number): number {
  if (v === undefined || v === null || v === "") return fallback; // thiếu giá trị → dùng mặc định, không phải 0
  const n = typeof v === "number" ? Math.round(v) : Number(String(v ?? "").replace(/[^\d]/g, ""));
  return Number.isFinite(n) && n >= 0 ? Math.min(n, MAX_FEE) : fallback;
}

export function normalizeShipping(raw: unknown): ShippingCfg {
  const d = defaultShipping();
  const r = isObj(raw) ? raw : {};
  const p = isObj(r.pickup) ? r.pickup : {};
  const dl = isObj(r.delivery) ? r.delivery : {};
  let rules = d.delivery.rules;
  if (Array.isArray(dl.rules)) {
    rules = [];
    const seen = new Set<string>();
    for (const x of dl.rules.slice(0, MAX_RULES)) {
      if (!isObj(x)) continue;
      const id = typeof x.id === "string" && /^[a-z0-9-]{1,24}$/.test(x.id) && !seen.has(x.id) ? x.id : `r-${rules.length + 1}-${Math.random().toString(36).slice(2, 6)}`;
      seen.add(id);
      const areas = Array.isArray(x.areas) ? [...new Set(x.areas.filter((t): t is string => typeof t === "string" && validAreaToken(t)))] : [];
      rules.push({ id, name: str(x.name, 80, "Khu vực"), fee: money(x.fee, 0), note: str(x.note, 120, ""), areas });
    }
  }
  return {
    pickup: { enabled: bool(p.enabled, d.pickup.enabled), label: str(p.label, 80, d.pickup.label) || d.pickup.label, note: str(p.note, 120, d.pickup.note) },
    delivery: {
      enabled: bool(dl.enabled, d.delivery.enabled), label: str(dl.label, 80, d.delivery.label) || d.delivery.label, note: str(dl.note, 160, d.delivery.note),
      allowOthers: bool(dl.allowOthers, d.delivery.allowOthers), defaultFee: money(dl.defaultFee, d.delivery.defaultFee), defaultNote: str(dl.defaultNote, 120, d.delivery.defaultNote), rules,
    },
    freeThreshold: money(r.freeThreshold, d.freeThreshold),
  };
}

/** Các phương thức giao hàng đang bật, theo thứ tự hiển thị. */
export function enabledShippingMethods(cfg: ShippingCfg): { id: string; label: string; note: string }[] {
  const out: { id: string; label: string; note: string }[] = [];
  if (cfg.pickup.enabled) out.push({ id: SHIP_PICKUP_ID, label: cfg.pickup.label, note: cfg.pickup.note });
  if (cfg.delivery.enabled) out.push({ id: SHIP_DELIVERY_ID, label: cfg.delivery.label, note: cfg.delivery.note });
  return out;
}

/** Quy tắc áp dụng cho một quận/huyện: ưu tiên quy tắc riêng quận/huyện, rồi tới quy tắc cả tỉnh/thành. */
export function findRule(cfg: ShippingCfg, provinceCode: string, districtCode: string): ShipRule | null {
  const rules = cfg.delivery.rules;
  return rules.find((r) => r.areas.includes(districtToken(districtCode))) ?? rules.find((r) => r.areas.includes(provinceToken(provinceCode))) ?? null;
}

export interface ShipChoice { method: string; provinceCode: string; districtCode: string }
export type ShipResult =
  | { ok: true; methodId: string; label: string; fee: number; freeShip: boolean; note: string; provinceCode: string; province: string; districtCode: string; district: string; ruleName: string }
  | { ok: false; field: "shippingMethod" | "provinceCode" | "districtCode"; error: string };

/** Tính phí giao hàng. Dùng ở server (quyết định) và trình duyệt (xem trước). */
export function resolveShipping(cfg: ShippingCfg, choice: ShipChoice, subtotal: number): ShipResult {
  if (choice.method === SHIP_PICKUP_ID) {
    if (!cfg.pickup.enabled) return { ok: false, field: "shippingMethod", error: "Phương thức nhận tại cửa hàng hiện không khả dụng." };
    return { ok: true, methodId: SHIP_PICKUP_ID, label: cfg.pickup.label, fee: 0, freeShip: false, note: cfg.pickup.note, provinceCode: "", province: "", districtCode: "", district: "", ruleName: "" };
  }
  if (choice.method !== SHIP_DELIVERY_ID || !cfg.delivery.enabled) return { ok: false, field: "shippingMethod", error: "Chọn phương thức giao hàng." };
  const province = getProvince(choice.provinceCode);
  if (!province) return { ok: false, field: "provinceCode", error: "Vui lòng chọn tỉnh/thành phố." };
  const district = getDistrict(choice.provinceCode, choice.districtCode);
  if (!district) return { ok: false, field: "districtCode", error: "Vui lòng chọn quận/huyện." };
  const rule = findRule(cfg, province[0], district[0]);
  if (!rule && !cfg.delivery.allowOthers) {
    return { ok: false, field: "districtCode", error: "Cửa hàng chưa hỗ trợ giao hàng tới khu vực này. Vui lòng liên hệ hotline hoặc chọn nhận tại cửa hàng." };
  }
  const base = rule ? rule.fee : cfg.delivery.defaultFee;
  const freeShip = cfg.freeThreshold > 0 && subtotal >= cfg.freeThreshold;
  return {
    ok: true, methodId: SHIP_DELIVERY_ID, label: cfg.delivery.label, fee: freeShip ? 0 : base, freeShip,
    note: rule ? rule.note : cfg.delivery.defaultNote, provinceCode: province[0], province: province[1], districtCode: district[0], district: district[1], ruleName: rule?.name ?? "",
  };
}

/* ===================== Thanh toán ===================== */

/** `content` là HTML đã lọc an toàn (soạn bằng trình soạn thảo trong trang quản trị), hiển thị khi khách chọn phương thức. */
export interface PaymentMethodCfg { id: string; label: string; enabled: boolean; content: string }

const MAX_PAYMENTS = 12;

const DEFAULT_PAYMENT_CONTENT: Record<string, string> = {
  cod: "<p>Thanh toán bằng tiền mặt cho nhân viên giao hàng khi nhận hàng.</p>",
  transfer: "<p>Sau khi nhận đơn, cửa hàng sẽ liên hệ để gửi thông tin tài khoản ngân hàng cho bạn.</p>",
  store: "<p>Thanh toán trực tiếp tại cửa hàng khi đến nhận hàng.</p>",
};

export function defaultPayments(): PaymentMethodCfg[] {
  return PAYMENT_METHODS.map((m) => ({ id: m.id, label: m.label, enabled: true, content: DEFAULT_PAYMENT_CONTENT[m.id] ?? "" }));
}

export const validPaymentId = (id: string) => /^[a-z0-9][a-z0-9_-]{1,23}$/.test(id);

export function normalizePayments(raw: unknown): PaymentMethodCfg[] {
  if (!Array.isArray(raw)) return defaultPayments();
  const out: PaymentMethodCfg[] = [];
  const seen = new Set<string>();
  for (const x of raw.slice(0, MAX_PAYMENTS)) {
    if (!isObj(x) || typeof x.id !== "string" || !validPaymentId(x.id) || seen.has(x.id)) continue;
    const label = str(x.label, 80, "");
    if (!label) continue;
    seen.add(x.id);
    out.push({ id: x.id, label, enabled: bool(x.enabled, true), content: typeof x.content === "string" ? sanitizeHtml(x.content.slice(0, 20000)) : "" });
  }
  return out.length ? out : defaultPayments();
}

export const enabledPayments = (list: PaymentMethodCfg[]) => list.filter((p) => p.enabled);

/* ===================== Nhãn hiển thị cho đơn hàng ===================== */

/** Nhãn giao hàng của đơn: ưu tiên nhãn đã lưu lúc đặt, đơn cũ tra theo mã phương thức cũ. */
export function shippingLabelOf(o: { shipping_method: string; shipping_label?: string }): string {
  return o.shipping_label || SHIPPING_METHODS.find((s) => s.id === o.shipping_method)?.label || o.shipping_method;
}
export function paymentLabelOf(o: { payment_method: string; payment_label?: string }): string {
  return o.payment_label || PAYMENT_METHODS.find((p) => p.id === o.payment_method)?.label || o.payment_method;
}
