import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatDate, formatVnd } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/config";
import type { OrderRow } from "@/lib/orders";
import { Pagination } from "@/components/Section";
import { OrderStatusBadge } from "@/components/admin/StatusBadge";

export const metadata: Metadata = { title: "Đơn hàng" };
type Props = { searchParams: Promise<{ status?: string; q?: string; page?: string }> };
const PER = 20;

export default async function AdminOrders({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const status = ORDER_STATUSES.some((s) => s.id === sp.status) ? sp.status! : "";
  const q = (sp.q ?? "").trim().slice(0, 60);
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const where: string[] = [];
  const args: (string | number)[] = [];
  if (status) { where.push("status = ?"); args.push(status); }
  if (q) { where.push("(code LIKE ? OR phone LIKE ? OR name LIKE ?)"); const like = `%${q.replace(/[%_]/g, "")}%`; args.push(like, like, like); }
  const w = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const db = getDb();
  const total = (db.prepare(`SELECT COUNT(*) AS n FROM orders ${w}`).get(...args) as { n: number }).n;
  const pages = Math.max(1, Math.ceil(total / PER));
  const rows = db.prepare(`SELECT * FROM orders ${w} ORDER BY id DESC LIMIT ? OFFSET ?`).all(...args, PER, (Math.min(page, pages) - 1) * PER) as OrderRow[];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-navy">Đơn hàng <span className="text-base font-semibold text-muted">({total})</span></h1>
      <form className="card flex flex-wrap gap-3 p-3" role="search">
        <input name="q" defaultValue={q} placeholder="Mã đơn, SĐT hoặc tên khách" className="input !min-h-10 min-w-48 flex-1" aria-label="Tìm đơn hàng" />
        <select name="status" defaultValue={status} className="input !min-h-10 sm:!w-52" aria-label="Lọc trạng thái">
          <option value="">Tất cả trạng thái</option>
          {ORDER_STATUSES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <button className="btn btn-dark !min-h-10" type="submit">Lọc</button>
      </form>
      {rows.length === 0 ? <div className="card p-8 text-center text-muted">Không có đơn hàng phù hợp.</div> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-surface text-xs uppercase text-muted"><tr><th className="p-3">Mã đơn</th><th className="p-3">Khách hàng</th><th className="p-3">Thời gian</th><th className="p-3 text-right">Tổng tiền</th><th className="p-3">Trạng thái</th></tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((o) => (
                <tr key={o.id} className="hover:bg-surface/60">
                  <td className="p-3"><Link href={`/admin/don-hang/${o.id}`} className="font-bold tracking-wider text-brand hover:underline">{o.code}</Link></td>
                  <td className="p-3">{o.name}<span className="block text-xs text-muted">{o.phone}</span></td>
                  <td className="p-3 text-muted">{formatDate(o.created_at)}</td>
                  <td className="p-3 text-right font-bold">{formatVnd(o.total)}</td>
                  <td className="p-3"><OrderStatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={Math.min(page, pages)} pages={pages} basePath="/admin/don-hang" params={{ status, q }} />
    </div>
  );
}
