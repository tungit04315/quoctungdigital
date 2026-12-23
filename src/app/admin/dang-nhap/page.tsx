import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { SITE } from "@/lib/config";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { Icon } from "@/components/admin/Icon";

export const metadata: Metadata = { title: "Đăng nhập quản trị" };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safe = next && (next === "/admin" || next.startsWith("/admin/")) && !next.startsWith("//") && !next.includes("\\") ? next : "/admin";
  const user = await getCurrentUser();
  if (user?.role === "admin") redirect(safe);

  const features = [
    { icon: "orders", text: "Theo dõi và xử lý đơn hàng theo thời gian thực" },
    { icon: "product", text: "Quản lý sản phẩm, phiên bản, giá và tồn kho" },
    { icon: "promo", text: "Mã giảm giá, banner và nội dung trang" },
  ] as const;

  return (
    <div className="adm">
      <div className="adm-login">
        <section className="adm-login-brand hidden lg:flex" aria-label="Giới thiệu hệ thống">
          <div className="adm-login-grid" aria-hidden="true" />
          <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#2563eb] text-base font-extrabold text-white">TM</span>
              <div className="leading-tight"><p className="text-lg font-extrabold text-white">{SITE.name}</p><p className="text-xs text-slate-400">Hệ thống quản trị</p></div>
            </div>
            <div className="max-w-md">
              <h1 className="text-4xl font-extrabold leading-tight text-white">Quản lý cửa hàng gọn gàng, rõ ràng, an toàn.</h1>
              <p className="mt-4 text-slate-300">Một nơi duy nhất để vận hành bán hàng: đơn hàng, kho, khuyến mãi và nội dung website.</p>
              <ul className="mt-8 space-y-4">
                {features.map((f) => (
                  <li key={f.text} className="flex items-center gap-3 text-sm text-slate-200">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sky-300"><Icon name={f.icon} size={18} /></span>{f.text}
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-xs text-slate-500">© {new Date().getFullYear()} {SITE.legalName}. Chỉ dành cho nhân sự được cấp quyền.</p>
          </div>
        </section>

        <section className="flex items-center justify-center px-5 py-10 sm:px-10">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-sm font-extrabold" style={{ color: "#fff" }}>TM</span>
              <div className="leading-tight"><p className="font-extrabold text-navy">{SITE.name}</p><p className="text-xs text-muted">Hệ thống quản trị</p></div>
            </div>
            <div className="mb-6">
              <span className="adm-badge" data-tone="info"><Icon name="shield" size={14} /> Khu vực bảo mật</span>
              <h2 className="mt-3 text-2xl font-extrabold text-navy">Chào mừng trở lại</h2>
              <p className="mt-1 text-sm text-muted">Đăng nhập bằng tài khoản quản trị để tiếp tục.</p>
            </div>
            <div className="card p-6"><AdminLoginForm next={safe} /></div>
            <p className="mt-6 text-center text-sm text-muted"><Link href="/" className="font-semibold text-brand hover:underline">← Về website bán hàng</Link></p>
          </div>
        </section>
      </div>
    </div>
  );
}
