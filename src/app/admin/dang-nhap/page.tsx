import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { SITE } from "@/lib/config";
import { AdminLoginForm } from "@/components/admin/AdminLoginForm";
import { BrandMark } from "@/components/admin/BrandMark";
import { Icon } from "@/components/admin/Icon";
import { LoginSpotlight } from "@/components/admin/LoginSpotlight";
import { getContent } from "@/lib/cms/content";
import "./login.css";

export const metadata: Metadata = { title: "Đăng nhập quản trị" };

/** Độ trễ để các phần lần lượt hiện ra. */
const delay = (s: number) => ({ "--d": `${s}s` }) as CSSProperties;

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const safe = next && (next === "/admin" || next.startsWith("/admin/")) && !next.startsWith("//") && !next.includes("\\") ? next : "/admin";
  const user = await getCurrentUser();
  if (user) redirect(safe);

  const { favicon } = (await getContent()).settings;

  const features = [
    { icon: "window", text: "Sửa chữ, ảnh và thứ tự các khối trang chủ" },
    { icon: "file", text: "Quản lý menu, dịch vụ, dự án, bảng giá và bài viết" },
    { icon: "message", text: "Theo dõi yêu cầu tư vấn từ khách hàng" },
  ] as const;

  return (
    <div className="adm">
      <div className="adm-login">
        <section className="adm-login-brand hidden lg:flex" aria-label="Giới thiệu hệ thống">
          <div className="fx-blob fx-blob-1" aria-hidden="true" />
          <div className="fx-blob fx-blob-2" aria-hidden="true" />
          <div className="fx-blob fx-blob-3" aria-hidden="true" />
          <div className="adm-login-grid" aria-hidden="true" />
          <LoginSpotlight />
          <div className="relative z-10 flex w-full flex-col justify-between p-12 xl:p-16">
            <div className="fx-in flex items-center gap-3">
              <span className="fx-logo"><BrandMark src={favicon} size={44} /></span>
              <div className="leading-tight"><p className="text-lg font-extrabold text-white">{SITE.name}</p><p className="text-xs text-slate-400">Hệ thống quản trị</p></div>
            </div>
            <div className="max-w-md">
              <h1 style={delay(0.1)} className="fx-in text-4xl font-extrabold leading-tight text-white">Cập nhật website gọn gàng, rõ ràng, <span className="fx-shine-text">an toàn.</span></h1>
              <p style={delay(0.2)} className="fx-in mt-4 text-slate-300">Một nơi duy nhất để cập nhật nội dung website và chăm sóc khách hàng.</p>
              <ul className="mt-8 space-y-4">
                {features.map((f, i) => (
                  <li key={f.text} style={delay(0.32 + i * 0.12)} className="fx-in">
                    <div className="fx-feature flex items-center gap-3 text-sm text-slate-200">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sky-300"><Icon name={f.icon} size={18} /></span>{f.text}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <p className="text-xs text-slate-500">© {new Date().getFullYear()} {SITE.legalName}. Chỉ dành cho nhân sự được cấp quyền.</p>
          </div>
        </section>

        <section className="fx-side flex items-center justify-center px-5 py-10 sm:px-10">
          <div className="relative z-10 w-full max-w-sm">
            <div className="fx-in mb-8 flex items-center gap-3 lg:hidden">
              <BrandMark src={favicon} size={40} />
              <div className="leading-tight"><p className="font-extrabold text-navy">{SITE.name}</p><p className="text-xs text-muted">Hệ thống quản trị</p></div>
            </div>
            <div style={delay(0.15)} className="fx-in mb-6">
              <span className="adm-badge" data-tone="info"><Icon name="shield" size={14} /> Khu vực bảo mật</span>
              <h2 className="mt-3 text-2xl font-extrabold text-navy">Chào mừng trở lại</h2>
              <p className="mt-1 text-sm text-muted">Đăng nhập bằng tài khoản quản trị để tiếp tục.</p>
            </div>
            <div style={delay(0.28)} className="fx-in">
              <div className="fx-card"><div className="card p-6"><AdminLoginForm next={safe} /></div></div>
            </div>
            <p style={delay(0.45)} className="fx-in mt-6 text-center text-sm text-muted"><Link href="/" className="font-semibold text-brand hover:underline">← Về website</Link></p>
          </div>
        </section>
      </div>
    </div>
  );
}
