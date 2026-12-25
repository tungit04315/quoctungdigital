import type { Metadata } from "next";
import Link from "next/link";
import { Icon, type IconName } from "@/components/admin/Icon";
import { PageTitle } from "@/components/admin/PageTitle";
import { PasswordForm, ProfileForm } from "@/components/cms/AccountForms";
import { NotConfigured } from "@/components/cms/NotConfigured";
import { requireAdmin } from "@/lib/auth";
import { db, firebaseEnabled } from "@/lib/cms/firebase";
import { parseUa } from "@/lib/cms/stats";
import { formatDate } from "@/lib/format";

export const metadata: Metadata = { title: "Tài khoản của tôi" };

const EVENTS: Record<string, { label: string; tone: string }> = {
  login_ok: { label: "Đăng nhập thành công", tone: "ok" }, login_fail: { label: "Đăng nhập thất bại", tone: "danger" },
  logout: { label: "Đăng xuất", tone: "info" }, password_changed: { label: "Đổi mật khẩu", tone: "warn" },
};
const TABS: { id: string; label: string; icon: IconName }[] = [
  { id: "tai-khoan", label: "Tài khoản", icon: "user" }, { id: "doi-mat-khau", label: "Đổi mật khẩu", icon: "key" }, { id: "lich-su", label: "Lịch sử truy cập", icon: "history" },
];

export default async function Account({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const me = await requireAdmin();
  if (!firebaseEnabled()) return <NotConfigured />;
  const { tab: t } = await searchParams;
  const tab = TABS.some((x) => x.id === t) ? t! : "tai-khoan";
  const p = (await db().collection("config").doc("profile").get()).data() ?? {};
  const logs = tab === "lich-su"
    ? (await db().collection("accessLog").orderBy("createdAt", "desc").limit(30).get()).docs.map((d) => ({ ...(d.data() as { event: string; ip: string; ua: string; createdAt: string; email: string }), id: d.id }))
    : [];
  return (
    <div className="space-y-5">
      <PageTitle title="Tài khoản của tôi" desc="Thông tin cá nhân, mật khẩu và lịch sử truy cập." />
      <div role="tablist" aria-label="Tài khoản" className="flex flex-wrap gap-1 border-b border-line">
        {TABS.map((x) => (
          <Link key={x.id} href={`/admin/tai-khoan?tab=${x.id}`} role="tab" aria-selected={tab === x.id} replace
            className={`-mb-px flex min-h-11 items-center gap-2 border-b-2 px-4 text-sm font-semibold ${tab === x.id ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink"}`}>
            <Icon name={x.icon} size={17} />{x.label}
          </Link>
        ))}
      </div>
      <div className="max-w-3xl">
        {tab === "tai-khoan" && <ProfileForm user={{ name: String(p.name || me.name), email: me.email, phone: String(p.phone || ""), address: String(p.address || ""), avatar: String(p.avatar || "") }} />}
        {tab === "doi-mat-khau" && <PasswordForm />}
      </div>
      {tab === "lich-su" && (logs.length === 0 ? <div className="card p-6 text-center text-sm text-muted">Chưa có lịch sử.</div> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[560px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase text-muted"><tr><th className="p-3">Sự kiện</th><th className="p-3">Email</th><th className="p-3">Thời gian</th><th className="p-3">Địa chỉ IP</th><th className="p-3">Thiết bị</th></tr></thead>
            <tbody className="divide-y divide-line">
              {logs.map((l) => { const ev = EVENTS[l.event] ?? { label: l.event, tone: "info" }; const u = parseUa(l.ua); return (
                <tr key={l.id}><td className="p-3"><span className="adm-badge" data-tone={ev.tone}>{ev.label}</span></td><td className="p-3 text-muted">{l.email}</td><td className="p-3 text-muted">{formatDate(l.createdAt)}</td><td className="p-3 font-mono text-xs">{l.ip}</td><td className="p-3 text-muted">{u.browser} · {u.device}</td></tr>
              ); })}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
