/* eslint-disable @next/next/no-img-element -- ảnh tải lên cục bộ (/uploads), kích thước do quản trị chọn */
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { Icon, type IconName } from "./Icon";
import { CrumbContext } from "./CrumbLabel";
import { adminLogout } from "@/app/admin/actions";
import { clearCache } from "@/app/admin/settings-actions";

export interface NavChild { href: string; label: string }
export interface NavItem { href: string; label: string; icon: IconName; badge?: number; children?: NavChild[] }
export interface NavGroup { title: string; items: NavItem[] }
interface Props {
  brand: string;
  user: { name: string; email: string; avatar?: string };
  groups: NavGroup[];
  alerts: { pendingOrders: number; newContacts: number };
  children: React.ReactNode;
  /** false: ẩn ô tìm đơn hàng và thông báo của phần cửa hàng. */
  shop?: boolean;
}

const CRUMBS: Record<string, string> = {
  "don-hang": "Đơn hàng", "san-pham": "Sản phẩm", "danh-muc": "Danh mục", "cap-1": "Danh mục cấp 1", "cap-2": "Danh mục cấp 2", "cap-3": "Danh mục cấp 3", "thuong-hieu": "Thương hiệu", "khuyen-mai": "Mã giảm giá",
  "khach-hang": "Khách hàng", "lien-he": "Yêu cầu tư vấn", "noi-dung": "Nội dung trang", seo: "SEO các trang", banner: "Banner & slideshow", "giao-dien": "Logo, Favicon & Footer", "tai-khoan": "Tài khoản của tôi", moi: "Thêm mới",
  "cau-hinh-chung": "Cấu hình chung", "dich-vu": "Dịch vụ", "yeu-cau": "Yêu cầu tư vấn", popup: "Cấu hình popup", hotline: "Cấu hình điện thoại", "mang-xa-hoi": "Cấu hình mạng xã hội",
};

// Sở thích giao diện (thu gọn menu, sáng/tối) lưu ở localStorage; đọc qua useSyncExternalStore để an toàn khi hydrate.
const PREF_EVENT = "adm-pref-change";
const subscribePref = (cb: () => void) => {
  window.addEventListener(PREF_EVENT, cb); window.addEventListener("storage", cb);
  return () => { window.removeEventListener(PREF_EVENT, cb); window.removeEventListener("storage", cb); };
};
const readCollapsed = () => { try { return localStorage.getItem("adm-collapsed") === "1"; } catch { return false; } };
const readTheme = (): "light" | "dark" => (document.documentElement.getAttribute("data-adm-theme") === "dark" ? "dark" : "light");
const notifyPref = () => window.dispatchEvent(new Event(PREF_EVENT));

function useClickAway(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) close(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    document.addEventListener("mousedown", down); document.addEventListener("keydown", key);
    return () => { document.removeEventListener("mousedown", down); document.removeEventListener("keydown", key); };
  }, [open, close]);
  return ref;
}

export function AdminShell({ brand, user, groups, alerts, children, shop = true }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [drawer, setDrawer] = useState(false);
  const [menu, setMenu] = useState(false);
  const [bell, setBell] = useState(false);
  const collapsed = useSyncExternalStore(subscribePref, readCollapsed, () => false);
  const theme = useSyncExternalStore(subscribePref, readTheme, () => "light" as const);
  // Nhóm menu con (Sản phẩm → Danh mục cấp 1/2/3…): người dùng bấm để mở/đóng; nhóm đang xem tự mở.
  const [crumbLabel, setCrumbLabel] = useState<string | null>(null);
  const [openSub, setOpenSub] = useState<Record<string, boolean>>({});
  const closeMenu = useCallback(() => setMenu(false), []);
  const closeBell = useCallback(() => setBell(false), []);
  const menuRef = useClickAway(menu, closeMenu);
  const bellRef = useClickAway(bell, closeBell);

  // Đóng drawer/menu khi chuyển trang (điều chỉnh state ngay trong lúc render, không cần effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) { setLastPath(pathname); setDrawer(false); setMenu(false); setBell(false); }

  // Vào admin bằng điều hướng phía client thì script khởi tạo trong layout chưa chạy: tự xác định giao diện.
  useEffect(() => {
    const cur = document.documentElement.getAttribute("data-adm-theme");
    if (cur === "light" || cur === "dark") return;
    let t: string | null = null;
    try { t = localStorage.getItem("adm-theme"); } catch {}
    if (t !== "light" && t !== "dark") t = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.setAttribute("data-adm-theme", t);
    notifyPref();
  }, []);
  useEffect(() => {
    if (!drawer) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setDrawer(false); };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [drawer]);

  const toggleCollapse = () => { try { localStorage.setItem("adm-collapsed", collapsed ? "0" : "1"); } catch {} notifyPref(); };
  const toggleTheme = () => {
    const n = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-adm-theme", n);
    try { localStorage.setItem("adm-theme", n); } catch {}
    notifyPref();
  };

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(href + "/"));

  // Breadcrumb từ URL
  const segs = pathname.split("/").filter(Boolean).slice(1);
  const crumbs = [{ href: "/admin", label: "Tổng quan" }, ...segs.map((s, i) => ({
    href: "/admin/" + segs.slice(0, i + 1).join("/"),
    label: (i === segs.length - 1 && crumbLabel) || (CRUMBS[s] ?? (/^\d+$/.test(s) ? (segs[i - 1] === "don-hang" ? `Đơn #${s}` : `Mã ${s}`) : s)),
  }))];

  const onSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    router.push(q ? `/admin/don-hang?q=${encodeURIComponent(q)}` : "/admin/don-hang");
  };
  const totalAlerts = alerts.pendingOrders + alerts.newContacts;
  const initials = user.name.trim().split(/\s+/).slice(-2).map((w) => w[0]?.toUpperCase()).join("") || "A";

  return (
    <div className="adm" data-collapsed={collapsed ? "true" : "false"}>
      <a href="#adm-main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-[70] focus:rounded focus:bg-white focus:p-2 focus:text-black">Bỏ qua điều hướng</a>
      {drawer && <div className="adm-overlay lg:hidden" onClick={() => setDrawer(false)} aria-hidden="true" />}

      <aside className="adm-sidebar" data-open={drawer} aria-label="Điều hướng quản trị">
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-line px-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand text-sm font-extrabold text-white" style={{ color: "#fff" }}>TM</span>
          <div className="adm-brand-text min-w-0 leading-tight">
            <p className="truncate text-sm font-extrabold text-navy">{brand}</p>
            <p className="text-[11px] text-muted">Hệ thống quản trị</p>
          </div>
          <button type="button" className="adm-iconbtn ml-auto lg:hidden" onClick={() => setDrawer(false)} aria-label="Đóng menu"><Icon name="x" /></button>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 pb-4">
          {groups.map((g) => (
            <div key={g.title}>
              <p className="adm-group-title">{g.title}</p>
              <ul className="space-y-0.5">
                {g.items.map((n) => {
                  if (n.children?.length) {
                    const childActive = n.children.some((c) => isActive(c.href));
                    const open = openSub[n.href] ?? childActive;
                    return (
                      <li key={n.href}>
                        <button type="button" className="adm-nav-item adm-tip w-full text-left" data-tip={n.label} data-group-active={childActive ? "true" : undefined} aria-expanded={open} aria-controls={`sub-${n.icon}`}
                          onClick={() => (collapsed ? router.push(n.children![0].href) : setOpenSub((m) => ({ ...m, [n.href]: !open })))}>
                          <Icon name={n.icon} size={19} />
                          <span className="adm-label flex-1 truncate">{n.label}</span>
                          <Icon name="chevron" size={16} className={`adm-label adm-chev ${open ? "rotate-180" : ""}`} />
                        </button>
                        {open && (
                          <ul id={`sub-${n.icon}`} className="adm-sub">
                            {n.children.map((c) => (
                              <li key={c.href}>
                                <Link href={c.href} className="adm-sub-item" aria-current={isActive(c.href) ? "page" : undefined}><span className="adm-sub-dot" aria-hidden="true" />{c.label}</Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  }
                  const active = isActive(n.href);
                  return (
                    <li key={n.href}>
                      <Link href={n.href} className="adm-nav-item adm-tip" data-tip={n.label} aria-current={active ? "page" : undefined} aria-label={collapsed ? n.label : undefined}>
                        <Icon name={n.icon} size={19} />
                        <span className="adm-label flex-1 truncate">{n.label}</span>
                        {!!n.badge && <span className="adm-label rounded-full bg-danger px-1.5 text-[11px] font-bold leading-5" style={{ color: "#fff" }}>{n.badge}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
        <div className="hidden shrink-0 border-t border-line p-3 lg:block">
          <button type="button" onClick={toggleCollapse} className="adm-nav-item adm-tip w-full" data-tip={collapsed ? "Mở rộng menu" : "Thu gọn menu"} aria-pressed={collapsed}>
            <Icon name="panel" size={19} /><span className="adm-label">Thu gọn menu</span>
          </button>
          <a href="/" target="_blank" rel="noopener" className="adm-nav-item adm-tip w-full" data-tip="Xem website">
            <Icon name="external" size={19} /><span className="adm-label">Xem website</span>
          </a>
        </div>
      </aside>

      <div className="adm-main">
        <header className="adm-header">
          <div className="flex h-16 items-center gap-2 px-4 sm:px-6">
            <button type="button" className="adm-iconbtn lg:hidden" onClick={() => setDrawer(true)} aria-label="Mở menu" aria-expanded={drawer}><Icon name="menu" /></button>
            {shop && <form onSubmit={onSearch} role="search" className="relative hidden max-w-md flex-1 md:block">
              <Icon name="search" size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input name="q" className="input !pl-9" placeholder="Tìm đơn hàng: mã đơn, SĐT, tên khách…" aria-label="Tìm đơn hàng" maxLength={60} />
            </form>}
            <div className="ml-auto flex items-center gap-1">
              <button type="button" className="adm-iconbtn" onClick={toggleTheme} aria-label={theme === "dark" ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối"}>
                <Icon name={theme === "dark" ? "sun" : "moon"} />
              </button>

              <div className="relative" ref={bellRef}>
                <button type="button" className="adm-iconbtn" onClick={() => { setBell((v) => !v); setMenu(false); }} aria-label={`Thông báo${totalAlerts ? `: ${totalAlerts} mục cần xử lý` : ""}`} aria-expanded={bell}>
                  <Icon name="bell" />{totalAlerts > 0 && <span className="adm-dot">{totalAlerts > 99 ? "99+" : totalAlerts}</span>}
                </button>
                {bell && (
                  <div className="adm-menu" role="menu">
                    <p className="px-3 py-2 text-xs font-bold uppercase tracking-wide text-muted">Cần xử lý</p>
                    {shop && <Link href="/admin/don-hang?status=pending" role="menuitem"><Icon name="orders" size={17} /><span className="flex-1">Đơn chờ xác nhận</span><b>{alerts.pendingOrders}</b></Link>}
                    <Link href={shop ? "/admin/lien-he" : "/admin/yeu-cau"} role="menuitem"><Icon name="message" size={17} /><span className="flex-1">Yêu cầu tư vấn mới</span><b>{alerts.newContacts}</b></Link>
                  </div>
                )}
              </div>

              <div className="relative" ref={menuRef}>
                <button type="button" onClick={() => { setMenu((v) => !v); setBell(false); }} className="flex min-h-10 items-center gap-2 rounded-xl py-1 pl-1 pr-2 hover:bg-[var(--adm-hover)]" aria-expanded={menu} aria-haspopup="menu" aria-label="Menu tài khoản">
                  {user.avatar ? <img src={user.avatar} alt="" className="h-8 w-8 rounded-full object-cover" /> : <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-xs font-bold" style={{ color: "#fff" }}>{initials}</span>}
                  <span className="hidden text-left leading-tight sm:block"><span className="block max-w-[140px] truncate text-sm font-semibold">{user.name}</span><span className="block text-[11px] text-muted">Quản trị viên</span></span>
                  <Icon name="chevron" size={16} className="hidden text-muted sm:block" />
                </button>
                {menu && (
                  <div className="adm-menu" role="menu">
                    <div className="border-b border-line px-3 py-2"><p className="truncate text-sm font-bold">{user.name}</p><p className="truncate text-xs text-muted">{user.email}</p></div>
                    <div className="pt-1">
                      {shop && <>
                      <Link href="/admin/tai-khoan" role="menuitem"><Icon name="user" size={17} />Thông tin tài khoản</Link>
                      <Link href="/admin/hotline" role="menuitem"><Icon name="call" size={17} />Cấu hình điện thoại</Link>
                      <Link href="/admin/mang-xa-hoi" role="menuitem"><Icon name="share" size={17} />Cấu hình mạng xã hội</Link>
                      <Link href="/admin/popup" role="menuitem"><Icon name="window" size={17} />Cấu hình popup</Link>
                      <Link href="/admin/cau-hinh-chung" role="menuitem"><Icon name="settings" size={17} />Cấu hình chung</Link>
                      </>}
                      {shop && <>
                      <form action={clearCache} onSubmit={() => setMenu(false)}><button type="submit" role="menuitem"><Icon name="broom" size={17} />Xóa files cache</button></form>
                      <Link href="/admin/tai-khoan?tab=lich-su" role="menuitem"><Icon name="history" size={17} />Lịch sử truy cập</Link>
                      <Link href="/admin/tai-khoan?tab=doi-mat-khau" role="menuitem"><Icon name="key" size={17} />Đổi mật khẩu</Link>
                      </>}
                      <a href="/" target="_blank" rel="noopener" role="menuitem"><Icon name="external" size={17} />Xem website</a>
                    </div>
                    <form action={adminLogout} className="mt-1 border-t border-line pt-1">
                      <button type="submit" role="menuitem" className="!text-danger"><Icon name="logout" size={17} />Đăng xuất</button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main id="adm-main" className="mx-auto w-full max-w-[1400px] px-4 py-5 sm:px-6">
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-1.5 text-xs text-muted">
            {crumbs.map((c, i) => (
              <span key={c.href} className="flex items-center gap-1.5">
                {i > 0 && <span aria-hidden="true">/</span>}
                {i === crumbs.length - 1 ? <span className="font-semibold text-ink" aria-current="page">{c.label}</span> : <Link href={c.href} className="hover:text-brand">{c.label}</Link>}
              </span>
            ))}
          </nav>
          <CrumbContext.Provider value={setCrumbLabel}>{children}</CrumbContext.Provider>
        </main>
      </div>
    </div>
  );
}
