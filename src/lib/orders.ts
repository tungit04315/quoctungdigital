import crypto from "node:crypto";
import { getDb } from "./db";
import { getPayments, getShipping } from "./checkout-settings";
import { enabledPayments, resolveShipping } from "./checkout-shared";
import { effectivePrice, validateCoupon, type Variant } from "./queries";

export interface CartInput { variantId: number; qty: number }

export interface PricedLine {
  variantId: number; productId: number; slug: string; name: string; variantLabel: string;
  price: number; original: number; qty: number; stock: number; categoryKind: string;
}

interface JoinedVariant extends Variant { p_name: string; p_slug: string; p_active: number; sale_ends_at: string | null; category_kind: string }

/** Tính lại giá từ database; không bao giờ tin giá do trình duyệt gửi lên. */
export function priceCart(items: CartInput[]): { lines: PricedLine[]; subtotal: number; problems: string[] } {
  const db = getDb();
  const problems: string[] = [];
  const merged = new Map<number, number>();
  for (const it of items) {
    if (!Number.isInteger(it.variantId) || !Number.isInteger(it.qty) || it.qty < 1) continue;
    merged.set(it.variantId, Math.min(10, (merged.get(it.variantId) ?? 0) + it.qty));
  }
  const lines: PricedLine[] = [];
  const stmt = db.prepare(
    `SELECT v.*, p.name AS p_name, p.slug AS p_slug, p.active AS p_active, p.sale_ends_at AS sale_ends_at, c.kind AS category_kind
     FROM variants v JOIN products p ON p.id = v.product_id JOIN categories c ON c.id = p.category_id WHERE v.id = ?`,
  );
  for (const [variantId, qty] of merged) {
    const v = stmt.get(variantId) as JoinedVariant | undefined;
    if (!v || !v.p_active) { problems.push("Một sản phẩm trong giỏ không còn được bán."); continue; }
    const label = [v.storage, v.color].filter(Boolean).join(" · ");
    if (v.stock <= 0) { problems.push(`${v.p_name} ${label} đã hết hàng.`); continue; }
    const q = Math.min(qty, v.stock);
    if (q < qty) problems.push(`${v.p_name} ${label} chỉ còn ${v.stock} sản phẩm.`);
    lines.push({
      variantId: v.id, productId: v.product_id, slug: v.p_slug, name: v.p_name, variantLabel: label,
      price: effectivePrice(v, v.sale_ends_at), original: v.price, qty: q, stock: v.stock, categoryKind: v.category_kind,
    });
  }
  return { lines, subtotal: lines.reduce((s, l) => s + l.price * l.qty, 0), problems };
}

function newOrderCode(): string {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `TM${ymd}${rand}`;
}

export interface OrderInput {
  userId: number | null; name: string; phone: string; email: string; address: string; note: string;
  shippingMethod: string; provinceCode: string; districtCode: string; paymentMethod: string; couponCode: string; items: CartInput[];
}

export type CreateOrderResult = { ok: true; code: string } | { ok: false; error: string };

class OrderError extends Error {}

export function createOrder(input: OrderInput): CreateOrderResult {
  const db = getDb();
  const run = db.transaction((): CreateOrderResult => {
    const { lines, subtotal, problems } = priceCart(input.items);
    if (lines.length === 0) throw new OrderError(problems[0] ?? "Giỏ hàng trống.");
    if (problems.length) throw new OrderError(problems.join(" ") + " Vui lòng kiểm tra lại giỏ hàng.");

    // Phí giao hàng luôn do server tính lại theo cấu hình hiện hành (không tin số tiền từ trình duyệt).
    const ship = resolveShipping(getShipping(), { method: input.shippingMethod, provinceCode: input.provinceCode, districtCode: input.districtCode }, subtotal);
    if (!ship.ok) throw new OrderError(ship.error);
    const fee = ship.fee;
    const pay = enabledPayments(getPayments()).find((p) => p.id === input.paymentMethod);
    if (!pay) throw new OrderError("Phương thức thanh toán không hợp lệ.");
    // Địa chỉ đầy đủ = số nhà/đường + quận/huyện + tỉnh/thành; nhận tại cửa hàng thì không cần địa chỉ.
    const address = ship.methodId === "delivery" ? [input.address, ship.district, ship.province].filter(Boolean).join(", ") : input.address || "Nhận tại cửa hàng";

    let discount = 0;
    let couponCode: string | null = null;
    if (input.couponCode.trim()) {
      const r = validateCoupon(input.couponCode, subtotal);
      if (!r.ok) throw new OrderError(r.error);
      discount = r.discount;
      couponCode = r.coupon.code;
      const upd = db.prepare("UPDATE coupons SET used = used + 1 WHERE id = ? AND (max_uses IS NULL OR used < max_uses)").run(r.coupon.id);
      if (upd.changes === 0) throw new OrderError("Mã giảm giá đã hết lượt sử dụng.");
    }

    // Trừ tồn kho có điều kiện để tránh bán vượt số lượng khi nhiều người đặt cùng lúc.
    const dec = db.prepare("UPDATE variants SET stock = stock - ? WHERE id = ? AND stock >= ?");
    for (const l of lines) {
      if (dec.run(l.qty, l.variantId, l.qty).changes === 0) throw new OrderError(`${l.name} vừa hết hàng. Vui lòng chọn lại.`);
    }

    const total = subtotal - discount + fee;
    const code = newOrderCode();
    const res = db.prepare(
      `INSERT INTO orders (code, user_id, name, phone, email, address, note, shipping_method, payment_method, subtotal, discount, shipping_fee, total, coupon_code,
         ship_province_code, ship_province, ship_district_code, ship_district, shipping_label, payment_label)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(code, input.userId, input.name, input.phone, input.email, address, input.note, ship.methodId, pay.id, subtotal, discount, fee, total, couponCode,
      ship.provinceCode, ship.province, ship.districtCode, ship.district, ship.label, pay.label);
    const orderId = Number(res.lastInsertRowid);
    const ins = db.prepare("INSERT INTO order_items (order_id, variant_id, product_id, name, variant_label, price, qty) VALUES (?, ?, ?, ?, ?, ?, ?)");
    for (const l of lines) ins.run(orderId, l.variantId, l.productId, l.name, l.variantLabel, l.price, l.qty);
    return { ok: true, code };
  });
  try {
    return run();
  } catch (e) {
    if (e instanceof OrderError) return { ok: false, error: e.message };
    throw e;
  }
}

export interface OrderRow {
  id: number; code: string; user_id: number | null; name: string; phone: string; email: string; address: string; note: string;
  shipping_method: string; payment_method: string; subtotal: number; discount: number; shipping_fee: number; total: number;
  coupon_code: string | null; status: string; created_at: string; updated_at: string;
  ship_province_code: string; ship_province: string; ship_district_code: string; ship_district: string; shipping_label: string; payment_label: string;
}
export interface OrderItemRow { id: number; order_id: number; name: string; variant_label: string; price: number; qty: number }

export function getOrderByCode(code: string): OrderRow | undefined {
  return getDb().prepare("SELECT * FROM orders WHERE code = ? COLLATE NOCASE").get(code.trim()) as OrderRow | undefined;
}
export function getOrderItems(orderId: number): OrderItemRow[] {
  return getDb().prepare("SELECT * FROM order_items WHERE order_id = ?").all(orderId) as OrderItemRow[];
}

/** Hủy đơn và hoàn lại tồn kho/mã giảm giá (dùng khi admin chuyển trạng thái sang "cancelled"). */
export function restockOrder(orderId: number): void {
  const db = getDb();
  const items = db.prepare("SELECT variant_id, qty FROM order_items WHERE order_id = ?").all(orderId) as { variant_id: number | null; qty: number }[];
  const up = db.prepare("UPDATE variants SET stock = stock + ? WHERE id = ?");
  for (const it of items) if (it.variant_id) up.run(it.qty, it.variant_id);
}
