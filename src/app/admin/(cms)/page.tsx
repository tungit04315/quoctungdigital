import Link from "next/link";
import { Icon, type IconName } from "@/components/admin/Icon";
import { ShareBars, VisitChart } from "@/components/admin/VisitCharts";
import { NotConfigured } from "@/components/cms/NotConfigured";
import { requireAdmin } from "@/lib/auth";
import { listRows } from "@/lib/cms/content";
import { db, firebaseEnabled } from "@/lib/cms/firebase";
import { visitStats, vnYearMonth } from "@/lib/cms/stats";
import { formatDate } from "@/lib/format";

export const metadata = { title: "Bảng điều khiển" };

type Shortcut = readonly [string, string, IconName];
const SHORTCUTS: Shortcut[] = [["/admin/cau-hinh", "Cấu hình website", "globe"], ["/admin/tai-khoan", "Tài khoản", "user"], ["/admin/tai-khoan?tab=doi-mat-khau", "Đổi mật khẩu", "key"], ["/admin/yeu-cau", "Thư liên hệ", "message"]];
const UTILS: Shortcut[] = [["/admin/popup", "Cấu hình popup", "window"], ["/admin/hotline", "Cấu hình điện thoại", "call"], ["/admin/mang-xa-hoi", "Cấu hình mạng xã hội", "share"]];

function Tiles({ title, items, cols }: { title: string; items: Shortcut[]; cols: string }) {
  return (
    <section className="card">
      <h2 className="border-b border-line px-5 py-3 font-bold">{title}</h2>
      <div className={`grid gap-3 p-4 ${cols}`}>
        {items.map(([href, label, icon]) => (
          <Link key={href} href={href} className="flex items-center gap-3 rounded-xl border border-line p-3 hover:border-brand">
            <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange-50 text-brand"><Icon name={icon} size={22} /></span>
            <span><span className="block font-semibold">{label}</span><span className="text-xs text-muted">Xem thêm</span></span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ m?: string; y?: string }> }) {
  const me = await requireAdmin();
  if (!firebaseEnabled()) return <NotConfigured />;
  const sp = await searchParams;
  const now = vnYearMonth();
  const month = Math.min(Math.max(Math.trunc(Number(sp.m)) || now.month, 1), 12);
  const year = Math.min(Math.max(Math.trunc(Number(sp.y)) || now.year, 2020), now.year + 1);
  const [visits, services, projects, posts, newCount, recentSnap, profile] = await Promise.all([
    visitStats(year, month), listRows("services"), listRows("projects"), listRows("posts"),
    db().collection("contacts").where("status", "==", "new").count().get(),
    db().collection("contacts").orderBy("createdAt", "desc").limit(6).get(),
    db().collection("config").doc("profile").get(),
  ]);
  const fresh = newCount.data().count;
  const stats: { label: string; value: number; icon: IconName; href: string; hot?: boolean }[] = [
    { label: "Yêu cầu tư vấn mới", value: fresh, icon: "message", href: "/admin/yeu-cau", hot: fresh > 0 },
    { label: "Dịch vụ", value: services.length, icon: "product", href: "/admin/services" },
    { label: "Dự án", value: projects.length, icon: "chart", href: "/admin/projects" },
    { label: "Bài viết", value: posts.length, icon: "file", href: "/admin/posts" },
  ];
  const recent = recentSnap.docs.map((d) => ({ ...(d.data() as { name: string; phone: string; status: string; createdAt: string }), id: d.id }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-navy">Xin chào, {String(profile.data()?.name || me.name)}</h1>
          <p className="mt-1 text-sm text-muted">Tổng quan hoạt động website hôm nay.</p>
        </div>
        <Link href="/admin/posts/moi" className="btn btn-primary"><Icon name="plus" size={17} /> Viết bài mới</Link>
      </div>

      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className={`card block p-4 hover:border-brand ${s.hot ? "border-brand" : ""}`}>
            <div className="flex items-start justify-between gap-2">
              <p className="text-sm text-muted">{s.label}</p>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-brand"><Icon name={s.icon} size={17} /></span>
            </div>
            <p className="mt-2 text-2xl font-extrabold text-navy">{s.value}</p>
          </Link>
        ))}
      </div>

      <Tiles title="Lối tắt" items={SHORTCUTS} cols="sm:grid-cols-2 xl:grid-cols-4" />
      <Tiles title="Cấu hình tiện ích" items={UTILS} cols="md:grid-cols-3" />

      <section className="card">
        <div className="flex items-center justify-between border-b border-line px-5 py-3"><h2 className="font-bold">Thống kê truy cập</h2><span className="text-sm text-muted">Tháng {visits.monthLabel}</span></div>
        <div className="grid gap-3 p-4 sm:grid-cols-3">
          {([["Lượt xem trong ngày", visits.today], ["Lượt xem 7 ngày", visits.week], ["Lượt xem trong tháng", visits.month]] as const).map(([l, v]) => (
            <div key={l} className="rounded-xl border border-line p-3"><p className="text-2xl font-extrabold text-navy">{v.toLocaleString("vi-VN")}</p><p className="text-xs text-muted">{l}</p></div>
          ))}
        </div>
        <form method="get" className="flex flex-wrap items-end gap-3 border-t border-line p-4">
          <div><label htmlFor="sm" className="label">Tháng</label><select id="sm" name="m" className="input" defaultValue={month}>{Array.from({ length: 12 }, (_, i) => <option key={i} value={i + 1}>Tháng {i + 1}</option>)}</select></div>
          <div><label htmlFor="sy" className="label">Năm</label><input id="sy" name="y" type="number" min={2020} max={now.year + 1} className="input !w-28" defaultValue={year} /></div>
          <button type="submit" className="btn btn-primary">Thống kê</button>
        </form>
        <div className="p-4 pt-0"><VisitChart daily={visits.daily} label={visits.monthLabel} /></div>
      </section>

      <div className="grid gap-5 xl:grid-cols-3">
        <section className="card p-4"><h2 className="mb-3 font-bold">Trình duyệt</h2><ShareBars rows={visits.browsers} empty="Chưa có dữ liệu trong tháng." /></section>
        <section className="card p-4"><h2 className="mb-3 font-bold">Thiết bị truy cập</h2><ShareBars rows={visits.devices} empty="Chưa có dữ liệu trong tháng." /></section>
        <section className="card p-4">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-bold">Yêu cầu mới nhất</h2><Link href="/admin/yeu-cau" className="text-sm font-semibold text-brand">Xem tất cả</Link></div>
          {recent.length === 0 ? <p className="py-6 text-center text-sm text-muted">Chưa có yêu cầu nào.</p> : (
            <ul className="divide-y divide-line">
              {recent.map((c) => (
                <li key={c.id} className="flex justify-between gap-2 py-2 text-sm">
                  <span><b>{c.name}</b> · {c.phone}<span className="block text-xs text-muted">{formatDate(c.createdAt)}</span></span>
                  {c.status === "new" && <span className="adm-badge self-center" data-tone="info">Mới</span>}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
