import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatDate, formatVnd } from "@/lib/format";

export const metadata: Metadata = { title: "Khách hàng" };
interface Row { id: number; name: string; email: string; phone: string; role: string; created_at: string; orders: number; spent: number }

export default async function AdminCustomers() {
  await requireAdmin();
  const rows = getDb().prepare(
    `SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at, COUNT(o.id) AS orders,
            COALESCE(SUM(CASE WHEN o.status != 'cancelled' THEN o.total END), 0) AS spent
     FROM users u LEFT JOIN orders o ON o.user_id = u.id GROUP BY u.id ORDER BY u.id DESC LIMIT 300`,
  ).all() as Row[];
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-navy">Khách hàng <span className="text-base font-semibold text-muted">({rows.length})</span></h1>
      <p className="text-sm text-muted">Chỉ gồm khách đã đăng ký tài khoản. Khách đặt hàng không đăng nhập xem trong mục Đơn hàng.</p>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line bg-surface text-xs uppercase text-muted"><tr><th className="p-3">Họ tên</th><th className="p-3">Liên hệ</th><th className="p-3">Đăng ký</th><th className="p-3 text-right">Đơn</th><th className="p-3 text-right">Đã mua</th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map((u) => (
              <tr key={u.id}>
                <td className="p-3 font-semibold">{u.name} {u.role === "admin" && <span className="adm-badge ml-1" data-tone="info">Quản trị</span>}</td>
                <td className="p-3">{u.email}<span className="block text-xs text-muted">{u.phone}</span></td>
                <td className="p-3 text-muted">{formatDate(u.created_at)}</td>
                <td className="p-3 text-right">{u.orders}</td>
                <td className="p-3 text-right font-semibold">{formatVnd(u.spent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
