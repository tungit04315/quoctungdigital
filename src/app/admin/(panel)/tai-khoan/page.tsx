import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { AdminPasswordForm, AdminProfileForm } from "@/components/admin/AccountForms";
import { Icon, type IconName } from "@/components/admin/Icon";
import { PageTitle } from "@/components/admin/PageTitle";

export const metadata: Metadata = { title: "Tài khoản của tôi" };

interface Log { id: number; event: string; ip: string; user_agent: string; created_at: string }
const EVENTS: Record<string, { label: string; tone: "ok" | "danger" | "info" | "warn" }> = {
  login_ok: { label: "Đăng nhập thành công", tone: "ok" }, login_fail: { label: "Đăng nhập thất bại", tone: "danger" },
  logout: { label: "Đăng xuất", tone: "info" }, password_changed: { label: "Đổi mật khẩu", tone: "warn" },
};
const TABS: { id: string; label: string; icon: IconName }[] = [
  { id: "tai-khoan", label: "Tài khoản", icon: "user" }, { id: "doi-mat-khau", label: "Đổi mật khẩu", icon: "key" }, { id: "lich-su", label: "Lịch sử truy cập", icon: "history" },
];

function device(ua: string) {
  if (!ua) return "Không rõ";
  const os = /Windows/i.test(ua) ? "Windows" : /Android/i.test(ua) ? "Android" : /iPhone|iPad|iOS/i.test(ua) ? "iOS" : /Mac OS/i.test(ua) ? "macOS" : /Linux/i.test(ua) ? "Linux" : "Khác";
  const br = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Trình duyệt khác";
  return `${br} · ${os}`;
}

export default async function AdminAccountPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const me = await requireAdmin();
  const { tab: t } = await searchParams;
  const tab = TABS.some((x) => x.id === t) ? t! : "tai-khoan";
  const extra = getDb().prepare("SELECT gender, birthday, avatar FROM users WHERE id = ?").get(me.id) as { gender: string; birthday: string; avatar: string } | undefined;
  const logs = tab === "lich-su"
    ? (getDb().prepare("SELECT id, event, ip, user_agent, created_at FROM admin_access_log WHERE user_id = ? OR email = ? ORDER BY id DESC LIMIT 30").all(me.id, me.email) as Log[])
    : [];

  return (
    <div className="space-y-5">
      <PageTitle title="Tài khoản của tôi" desc="Quản lý thông tin cá nhân, mật khẩu và xem lịch sử truy cập." />
      <div role="tablist" aria-label="Tài khoản" className="flex flex-wrap gap-1 border-b border-line">
        {TABS.map((x) => (
          <Link key={x.id} href={`/admin/tai-khoan?tab=${x.id}`} role="tab" aria-selected={tab === x.id} replace
            className={`-mb-px flex min-h-11 items-center gap-2 border-b-2 px-4 text-sm font-semibold ${tab === x.id ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink"}`}>
            <Icon name={x.icon} size={17} />{x.label}
          </Link>
        ))}
      </div>
      <div className="max-w-3xl">
        {tab === "tai-khoan" && <AdminProfileForm user={{ name: me.name, email: me.email, phone: me.phone, address: me.address, gender: extra?.gender ?? "", birthday: extra?.birthday ?? "", avatar: extra?.avatar ?? "" }} />}
        {tab === "doi-mat-khau" && <AdminPasswordForm />}
      </div>
      {tab === "lich-su" && (logs.length === 0 ? <div className="card p-6 text-center text-sm text-muted">Chưa có lịch sử. Các lần đăng nhập từ nay sẽ được ghi lại tại đây.</div> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase text-muted"><tr><th className="p-3">Sự kiện</th><th className="p-3">Thời gian</th><th className="p-3">Địa chỉ IP</th><th className="p-3">Thiết bị</th></tr></thead>
            <tbody className="divide-y divide-line">
              {logs.map((l) => { const ev = EVENTS[l.event] ?? { label: l.event, tone: "info" as const }; return (
                <tr key={l.id}><td className="p-3"><span className="adm-badge" data-tone={ev.tone}>{ev.label}</span></td><td className="p-3 text-muted">{formatDate(l.created_at)}</td><td className="p-3 font-mono text-xs">{l.ip}</td><td className="p-3 text-muted">{device(l.user_agent)}</td></tr>
              ); })}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
