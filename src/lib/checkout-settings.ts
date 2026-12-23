import { getDb } from "./db";
import { writeSetting } from "./settings";
import { normalizePayments, normalizeShipping, type PaymentMethodCfg, type ShippingCfg } from "./checkout-shared";

/** Đọc/ghi cấu hình giao hàng và thanh toán trong bảng site_settings (chỉ chạy ở server). */
function read(key: string): unknown {
  const row = getDb().prepare("SELECT value FROM site_settings WHERE key = ?").get(key) as { value: string } | undefined;
  if (!row) return null;
  try { return JSON.parse(row.value); } catch { return null; }
}

export const getShipping = (): ShippingCfg => normalizeShipping(read("shipping"));
export function getPayments(): PaymentMethodCfg[] {
  const raw = read("payment");
  return normalizePayments(raw && typeof raw === "object" ? (raw as { methods?: unknown }).methods : null);
}

export function saveShipping(cfg: ShippingCfg): void { writeSetting("shipping", cfg); }
// writeSetting nhận object; danh sách phương thức thanh toán được bọc trong { methods }.
export function savePayments(list: PaymentMethodCfg[]): void { writeSetting("payment", { methods: list }); }
