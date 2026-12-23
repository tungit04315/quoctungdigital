import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatDate, formatVnd } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/config";
import { paymentLabelOf, shippingLabelOf } from "@/lib/checkout-shared";
import { getOrderItems, type OrderRow } from "@/lib/orders";
import { updateOrderStatus } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { OrderStatusBadge } from "@/components/admin/StatusBadge";

export const metadata: Metadata = { title: "Chi tiết đơn hàng" };
type Props = { params: Promise<{ id: string }> };

export default async function AdminOrderDetail({ params }: Props) {
  await requireAdmin();
  const { id } = await params;
  const order = getDb().prepare("SELECT * FROM orders WHERE id = ?").get(parseInt(id, 10) || 0) as OrderRow | undefined;
  if (!order) notFound();
  const items = getOrderItems(order.id);
  const cancelled = order.status === "cancelled";

  return (
    <div className="space-y-5">
      <Link href="/admin/don-hang" className="text-sm font-semibold text-brand hover:underline">← Danh sách đơn hàng</Link>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-extrabold tracking-wider text-navy">{order.code}</h1><p className="text-sm text-muted">Đặt lúc {formatDate(order.created_at)} · Cập nhật {formatDate(order.updated_at)}</p></div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="card space-y-1 p-4 text-sm" aria-labelledby="cust">
          <h2 id="cust" className="mb-2 font-extrabold">Người nhận</h2>
          <p><b>{order.name}</b></p>
          <p>ĐT: <a className="font-semibold text-brand" href={`tel:${order.phone}`}>{order.phone}</a></p>
          {order.email && <p>Email: {order.email}</p>}
          <p>Địa chỉ: {order.address}</p>
          {order.note && <p>Ghi chú: <i>{order.note}</i></p>}
          <p className="pt-2 text-muted">Giao hàng: {shippingLabelOf(order)}{order.ship_province ? ` · ${order.ship_district}, ${order.ship_province}` : ""}</p>
          <p className="text-muted">Thanh toán: {paymentLabelOf(order)}</p>
        </section>

        <section className="card p-4" aria-labelledby="st">
          <h2 id="st" className="mb-2 font-extrabold">Cập nhật trạng thái</h2>
          {cancelled ? <p className="text-sm text-muted">Đơn đã hủy (tồn kho đã được hoàn lại) nên không thể mở lại. Hãy tạo đơn mới nếu khách vẫn muốn mua.</p> : (
            <div className="flex flex-wrap gap-2">
              {ORDER_STATUSES.filter((s) => s.id !== order.status).map((s) => (
                <form key={s.id} action={updateOrderStatus}>
                  <input type="hidden" name="id" value={order.id} />
                  <input type="hidden" name="status" value={s.id} />
                  {s.id === "cancelled"
                    ? <ConfirmButton title="Hủy đơn hàng" confirmLabel="Hủy đơn" message="Hủy đơn hàng này? Tồn kho sẽ được hoàn lại và không thể mở lại.">Hủy đơn</ConfirmButton>
                    : <button type="submit" className="btn btn-dark !min-h-10">{s.label}</button>}
                </form>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="card p-4" aria-labelledby="items">
        <h2 id="items" className="mb-3 font-extrabold">Sản phẩm</h2>
        <ul className="divide-y divide-line border-y border-line">
          {items.map((i) => (
            <li key={i.id} className="flex justify-between gap-3 py-2.5 text-sm">
              <span>{i.name}{i.variant_label ? ` (${i.variant_label})` : ""} × {i.qty}</span>
              <span className="font-semibold">{formatVnd(i.price * i.qty)}</span>
            </li>
          ))}
        </ul>
        <dl className="ml-auto mt-3 max-w-xs space-y-1 text-sm">
          <div className="flex justify-between"><dt>Tạm tính</dt><dd>{formatVnd(order.subtotal)}</dd></div>
          {order.discount > 0 && <div className="flex justify-between"><dt>Giảm giá{order.coupon_code ? ` (${order.coupon_code})` : ""}</dt><dd>−{formatVnd(order.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Phí giao hàng</dt><dd>{order.shipping_fee ? formatVnd(order.shipping_fee) : "Miễn phí"}</dd></div>
          <div className="flex justify-between text-base font-extrabold"><dt>Tổng cộng</dt><dd className="text-brand">{formatVnd(order.total)}</dd></div>
        </dl>
      </section>
    </div>
  );
}
