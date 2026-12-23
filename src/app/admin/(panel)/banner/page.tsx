import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { listBannersAdmin } from "@/lib/banners";
import { BANNER_POSITIONS, isBannerPosition } from "@/lib/banner-shared";
import { BannersTable } from "@/components/admin/BannersTable";
import { PageTitle } from "@/components/admin/PageTitle";

export const metadata: Metadata = { title: "Banner & slideshow" };
type Props = { searchParams: Promise<{ position?: string; q?: string; deleted?: string }> };

export default async function AdminBanners({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const position = isBannerPosition(sp.position ?? "") ? sp.position : undefined;
  const q = (sp.q ?? "").trim().slice(0, 60);
  const rows = listBannersAdmin({ position, q }).map((b) => ({ id: b.id, title: b.title, link: b.link, image: b.image, sort: b.sort, active: b.active, position: b.position }));
  const deleted = Number(sp.deleted);
  return (
    <div className="space-y-4">
      <PageTitle title="Quản lý banner & slideshow" desc="Ảnh banner trang chủ: slideshow chính và hai banner bên phải. Lưu xong hiển thị ngay trên website." />
      {sp.deleted !== undefined && Number.isFinite(deleted) && (
        <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-ok">Đã xóa {deleted} banner.</p>
      )}
      <nav aria-label="Vị trí banner" className="flex flex-wrap gap-2">
        <Link href="/admin/banner" aria-current={!position ? "page" : undefined} className={`btn !min-h-10 ${!position ? "btn-primary" : "btn-outline"}`}>Tất cả</Link>
        {BANNER_POSITIONS.map((p) => (
          <Link key={p.id} href={`/admin/banner?position=${p.id}`} aria-current={position === p.id ? "page" : undefined} className={`btn !min-h-10 ${position === p.id ? "btn-primary" : "btn-outline"}`}>{p.label}</Link>
        ))}
      </nav>
      <form className="card flex flex-wrap items-end gap-3 p-3" role="search">
        {position && <input type="hidden" name="position" value={position} />}
        <div className="min-w-48 flex-1">
          <label htmlFor="q" className="label">Tìm kiếm banner</label>
          <input id="q" name="q" defaultValue={q} placeholder="Tìm theo tiêu đề hoặc liên kết" className="input !min-h-10" />
        </div>
        <button className="btn btn-dark !min-h-10" type="submit">Tìm</button>
      </form>
      <BannersTable rows={rows} newHref={position ? `/admin/banner/moi?position=${position}` : "/admin/banner/moi"} />
    </div>
  );
}
