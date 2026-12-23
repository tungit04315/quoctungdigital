import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatDate, formatVnd } from "@/lib/format";
import { Icon, type IconName } from "@/components/admin/Icon";
import { ShareBars, VisitChart } from "@/components/admin/VisitCharts";
import { getVisitStats, vnYearMonth } from "@/lib/visitors";
import { OrderStatusBadge } from "@/components/admin/StatusBadge";
import type { OrderRow } from "@/lib/orders";

const one = <T,>(sql: string) => getDb().prepare(sql).get() as T;

export const metadata = { title: "Bảng điều khiển" };

export default async function AdminDashboard({ searchParams }: { searchParams: Promise<{ m?: string; y?: string }> }) {
  const me = await requireAdmin();
  const sp = await searchParams;
  const now = vnYearMonth();
  const vMonth = Math.min(Math.max(Number(sp.m) || now.month, 1), 12);
  const vYear = Math.min(Math.max(Number(sp.y) || now.year, 2020), now.year + 1);
  const visits = getVisitStats(vYear, vMonth);
  const pending = one<{ n: number }>("SELECT COUNT(*) AS n FROM orders WHERE status = 'pending'").n;
  const today = one<{ n: number; t: number }>("SELECT COUNT(*) AS n, COALESCE(SUM(total),0) AS t FROM orders WHERE status != 'cancelled' AND date(created_at,'+7 hours') = date('now','+7 hours')");
  const month = one<{ n: number; t: number }>("SELECT COUNT(*) AS n, COALESCE(SUM(total),0) AS t FROM orders WHERE status != 'cancelled' AND strftime('%Y-%m',created_at,'+7 hours') = strftime('%Y-%m','now','+7 hours')");
  const contacts = one<{ n: number }>("SELECT COUNT(*) AS n FROM contacts WHERE status = 'new'").n;
  const products = one<{ n: number }>("SELECT COUNT(*) AS n FROM products WHERE active = 1").n;
  const low = getDb().prepare(
    `SELECT p.id, p.name, v.storage, v.color, v.stock FROM variants v JOIN products p ON p.id = v.product_id
     WHERE p.active = 1 AND v.stock <= 2 ORDER BY v.stock, p.name LIMIT 8`,
  ).all() as { id: number; name: string; storage: string; color: string; stock: number }[];
  const recent = getDb().prepare("SELECT * FROM orders ORDER BY id DESC LIMIT 6").all() as OrderRow[];

  const stats: { label: string; value: string; sub?: string; icon: IconName; href?: string; hot?: boolean }[] = [
    { label: "Đơn chờ xác nhận", value: String(pending), icon: "orders", href: "/admin/don-hang?status=pending", hot: pending > 0 },
    { label: "Đơn hôm nay", value: String(today.n), sub: formatVnd(today.t), icon: "chart" },
    { label: "Doanh số tháng này", value: formatVnd(month.t), sub: `${month.n} đơn`, icon: "chart" },
    { label: "Yêu cầu tư vấn mới", value: String(contacts), icon: "message", href: "/admin/lien-he", hot: contacts > 0 },
    { label: "Sản phẩm đang bán", value: String(products), icon: "product", href: "/admin/san-pham" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Xin chào, {me.name}</h1>
          <p className="mt-1 text-sm text-muted">Tổng quan hoạt động cửa hàng hôm nay.</p>
        </div>
        <Link href="/admin/san-pham/moi" className="btn btn-primary"><Icon name="plus" size={17} /> Thêm sản phẩm</Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map((s) => {
          const body = (
            <div className={`card h-full p-4 transition-colors ${s.href ? "hover:border-brand" : ""} ${s.hot ? "border-brand" : ""}`}>
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-muted">{s.label}</p>
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${s.hot ? "bg-brand text-white" : "bg-orange-50 text-brand"}`} style={s.hot ? { color: "#fff" } : undefined}><Icon name={s.icon} size={17} /></span>
              </div>
              <p className="mt-2 text-2xl font-extrabold text-navy">{s.value}</p>
              {s.sub && <p className="text-xs text-muted">{s.sub}</p>}
            </div>
          );
          return s.href ? <Link key={s.label} href={s.href} className="block h-full">{body}</Link> : <div key={s.label}>{body}</div>;
        })}
      </div>

      <section className="card" aria-labelledby="short">
        <h2 id="short" className="border-b border-line px-5 py-3 font-bold">Bảng điều khiển</h2>
        <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4">
          {([["/admin/cau-hinh-chung", "Cấu hình website", "globe"], ["/admin/tai-khoan", "Tài khoản", "user"], ["/admin/tai-khoan?tab=doi-mat-khau", "Đổi mật khẩu", "key"], ["/admin/lien-he", "Thư liên hệ", "message"]] as const).map(([href, label, icon]) => (
            <Link key={href} href={href} className="flex items-center gap-3 rounded-xl border border-line p-3 hover:border-brand">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange-50 text-brand"><Icon name={icon} size={22} /></span>
              <span><span className="block font-semibold">{label}</span><span className="text-xs text-muted">Xem thêm</span></span>
            </Link>
          ))}
        </div>
      </section>
      <section className="card" aria-labelledby="util">
        <h2 id="util" className="border-b border-line px-5 py-3 font-bold">Cấu hình tiện ích</h2>
        <div className="grid gap-3 p-4 md:grid-cols-3">
          {([["/admin/popup", "Cấu hình popup", "window"], ["/admin/hotline", "Cấu hình điện thoại", "call"], ["/admin/mang-xa-hoi", "Cấu hình mạng xã hội", "share"]] as const).map(([href, label, icon]) => (
            <Link key={href} href={href} className="flex items-center gap-3 rounded-xl border border-line p-3 hover:border-brand">
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange-50 text-brand"><Icon name={icon} size={22} /></span>
              <span><span className="block font-semibold">{label}</span><span className="text-xs italic text-muted">Chi tiết</span></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="card" aria-labelledby="vis">
        <div className="flex items-center justify-between border-b border-line px-5 py-3"><h2 id="vis" className="font-bold">Thống kê truy cập</h2><span className="text-sm text-muted">Tháng {visits.monthLabel}</span></div>
        <div className="grid gap-3 p-4 sm:grid-cols-2 xl:grid-cols-4">
          {([["Đang online", visits.online], ["Lượt xem trong ngày", visits.today], ["Lượt xem 7 ngày", visits.week], ["Lượt xem trong tháng", visits.month]] as const).map(([l, v]) => (
            <div key={l} className="rounded-xl border border-line p-3"><p className="text-2xl font-extrabold text-navy">{v.toLocaleString("vi-VN")}</p><p className="text-xs text-muted">{l}</p></div>
          ))}
        </div>
        <form method="get" className="flex flex-wrap items-end gap-3 border-t border-line p-4">
          <div><label htmlFor="sm" className="label">Tháng</label><select id="sm" name="m" className="input" defaultValue={vMonth}>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>Tháng {i + 1}</option>)}</select></div>
          <div><label htmlFor="sy" className="label">Năm</label><input id="sy" name="y" type="number" min={2020} max={now.year + 1} className="input w-28" defaultValue={vYear} /></div>
          <button type="submit" className="btn btn-primary">Thống kê</button>
        </form>
        <div className="p-4 pt-0"><VisitChart daily={visits.daily} label={visits.monthLabel} /></div>
        <p className="px-5 pb-4 text-xs text-muted">Số liệu là lượt xem trang của khách (không tính trình thu thập tự động và khu quản trị), tính theo giờ Việt Nam, ghi nhận từ khi nâng cấp này được triển khai.</p>
      </section>
      <div className="grid gap-5 xl:grid-cols-3">
        <section className="card p-4" aria-labelledby="br"><h2 id="br" className="mb-3 font-bold">Trình duyệt</h2><ShareBars rows={visits.browsers} empty="Chưa có dữ liệu trong tháng." /></section>
        <section className="card p-4" aria-labelledby="dv"><h2 id="dv" className="mb-3 font-bold">Thiết bị truy cập</h2><ShareBars rows={visits.devices} empty="Chưa có dữ liệu trong tháng." /></section>
        <section className="card p-4" aria-labelledby="ip"><h2 id="ip" className="mb-3 font-bold">Top IP truy cập nhiều nhất</h2>
          {visits.topIps.length === 0 ? <p className="py-6 text-center text-sm text-muted">Chưa có dữ liệu trong tháng.</p> : <ul className="divide-y divide-line">{visits.topIps.map((t) => <li key={t.ip} className="flex justify-between py-2 text-sm"><span className="font-mono">{t.ip}</span><b>{t.n.toLocaleString("vi-VN")}</b></li>)}</ul>}
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="card p-4" aria-labelledby="recent">
          <div className="mb-3 flex items-center justify-between"><h2 id="recent" className="font-extrabold">Đơn hàng mới nhất</h2><Link href="/admin/don-hang" className="text-sm font-semibold text-brand hover:underline">Xem tất cả</Link></div>
          {recent.length === 0 ? <p className="py-6 text-center text-sm text-muted">Chưa có đơn hàng nào.</p> : (
            <ul className="divide-y divide-line">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/don-hang/${o.id}`} className="flex flex-wrap items-center justify-between gap-2 py-2.5 hover:text-brand">
                    <span><span className="font-bold tracking-wider">{o.code}</span><span className="block text-xs text-muted">{o.name} · {formatDate(o.created_at)}</span></span>
                    <span className="flex flex-col items-end gap-1"><span className="font-bold">{formatVnd(o.total)}</span><OrderStatusBadge status={o.status} /></span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
        <section className="card p-4" aria-labelledby="low">
          <h2 id="low" className="mb-3 font-extrabold">Sắp hết hàng (≤ 2)</h2>
          {low.length === 0 ? <p className="py-6 text-center text-sm text-muted">Tồn kho đang ổn.</p> : (
            <ul className="divide-y divide-line">
              {low.map((l, i) => (
                <li key={i} className="flex items-center justify-between gap-2 py-2.5 text-sm">
                  <Link href={`/admin/san-pham/${l.id}`} className="hover:text-brand">{l.name} <span className="text-muted">{[l.storage, l.color].filter(Boolean).join(" · ")}</span></Link>
                  <span className="adm-badge" data-tone={l.stock === 0 ? "danger" : "warn"}>{l.stock === 0 ? "Hết hàng" : `Còn ${l.stock}`}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
