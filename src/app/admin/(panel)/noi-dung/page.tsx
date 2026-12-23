import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { LOCKED_PAGE_SLUG, listPagesAdmin, pagePath } from "@/lib/pages";
import { PagesTable } from "@/components/admin/PagesTable";
import { PageTitle } from "@/components/admin/PageTitle";

export const metadata: Metadata = { title: "Nội dung trang" };
type Props = { searchParams: Promise<{ q?: string; deleted?: string; skipped?: string }> };

export default async function AdminContent({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 60);
  const rows = listPagesAdmin(q).map((p) => ({
    slug: p.slug, title: p.title, active: p.active, sort: p.sort, locked: p.slug === LOCKED_PAGE_SLUG, viewHref: pagePath(p.slug),
  }));
  const deleted = Number(sp.deleted);
  return (
    <div className="space-y-4">
      <PageTitle title="Quản lý nội dung trang" desc="Giới thiệu, chính sách, hướng dẫn… Mỗi trang có SEO và Schema JSON riêng; lưu xong hiển thị ngay trên website." />
      {sp.deleted !== undefined && Number.isFinite(deleted) && (
        <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-ok">
          Đã xóa {deleted} trang.{sp.skipped ? " Trang Giới thiệu được giữ lại vì không thể xóa." : ""}
        </p>
      )}
      <form className="card flex flex-wrap items-end gap-3 p-3" role="search">
        <div className="min-w-48 flex-1">
          <label htmlFor="q" className="label">Tìm kiếm nội dung</label>
          <input id="q" name="q" defaultValue={q} placeholder="Tìm theo tiêu đề hoặc đường dẫn" className="input !min-h-10" />
        </div>
        <button className="btn btn-dark !min-h-10" type="submit">Tìm</button>
      </form>
      <PagesTable rows={rows} />
    </div>
  );
}
