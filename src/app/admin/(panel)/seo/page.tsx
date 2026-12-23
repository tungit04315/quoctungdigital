import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { listPagesAdmin, pagePath } from "@/lib/pages";
import { SEO_SCOPE_LABEL, SYSTEM_ROUTES, type SeoScope } from "@/lib/seo-shared";
import { Pagination } from "@/components/Section";
import { PageTitle } from "@/components/admin/PageTitle";

export const metadata: Metadata = { title: "SEO các trang" };
type Props = { searchParams: Promise<{ scope?: string; q?: string; page?: string }> };
const PER = 25;
const SCOPES: SeoScope[] = ["route", "page", "category", "product"];

interface Item { key: string; name: string; path: string; active: boolean }
interface SeoInfo { seo_title: string; robots_index: number; robots_flags: string; schema_json: string }

export default async function AdminSeoOverview({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const scope: SeoScope = SCOPES.includes(sp.scope as SeoScope) ? (sp.scope as SeoScope) : "route";
  const q = (sp.q ?? "").trim().slice(0, 60);
  const pageNo = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const db = getDb();
  const like = `%${q.replace(/[\\%_]/g, "")}%`;

  let items: Item[] = [];
  let total = 0;
  if (scope === "route") {
    items = SYSTEM_ROUTES.filter((r) => !q || r.label.toLowerCase().includes(q.toLowerCase())).map((r) => ({ key: r.key, name: r.label, path: r.path, active: true }));
    total = items.length;
  } else if (scope === "page") {
    items = listPagesAdmin(q).map((p) => ({ key: p.slug, name: p.title, path: pagePath(p.slug), active: p.active }));
    total = items.length;
  } else {
    const table = scope === "category" ? "categories" : "products";
    const prefix = scope === "category" ? "/danh-muc/" : "/san-pham/";
    const where = q ? "WHERE name LIKE ? OR slug LIKE ?" : "";
    const args = q ? [like, like] : [];
    total = (db.prepare(`SELECT COUNT(*) AS n FROM ${table} ${where}`).get(...args) as { n: number }).n;
    const pages = Math.max(1, Math.ceil(total / PER));
    const rows = db.prepare(`SELECT id, name, slug, active FROM ${table} ${where} ORDER BY id DESC LIMIT ? OFFSET ?`)
      .all(...args, PER, (Math.min(pageNo, pages) - 1) * PER) as { id: number; name: string; slug: string; active: number }[];
    items = rows.map((r) => ({ key: String(r.id), name: r.name, path: `${prefix}${r.slug}`, active: !!r.active }));
  }
  const pages = Math.max(1, Math.ceil(total / PER));
  const info = new Map((db.prepare("SELECT key, seo_title, robots_index, robots_flags, schema_json FROM seo_meta WHERE scope = ?").all(scope) as (SeoInfo & { key: string })[]).map((r) => [r.key, r]));
  const editHref = (it: Item) => (scope === "page" ? `/admin/noi-dung/${it.key}#seo` : `/admin/seo/${scope}.${it.key}`);

  return (
    <div className="space-y-4">
      <PageTitle title="SEO các trang" desc="Tiêu đề, mô tả, từ khóa, robots và Schema JSON cho mọi loại trang. Trang chưa cấu hình dùng giá trị mặc định và schema tự động." />
      <nav aria-label="Loại trang" className="flex flex-wrap gap-2">
        {SCOPES.map((s) => (
          <Link key={s} href={`/admin/seo?scope=${s}`} aria-current={s === scope ? "page" : undefined}
            className={`btn !min-h-10 ${s === scope ? "btn-primary" : "btn-outline"}`}>{SEO_SCOPE_LABEL[s]}</Link>
        ))}
      </nav>
      <form className="card flex gap-3 p-3" role="search">
        <input type="hidden" name="scope" value={scope} />
        <input name="q" defaultValue={q} placeholder="Tìm theo tên hoặc đường dẫn" className="input !min-h-10 flex-1" aria-label="Tìm trang" />
        <button className="btn btn-dark !min-h-10" type="submit">Tìm</button>
      </form>
      {items.length === 0 ? <div className="card p-8 text-center text-muted">Không có trang nào.</div> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-surface text-xs uppercase text-muted"><tr><th className="p-3">Trang</th><th className="p-3">SEO</th><th className="p-3 text-right">Thao tác</th></tr></thead>
            <tbody className="divide-y divide-line">
              {items.map((it) => {
                const s = info.get(it.key);
                return (
                  <tr key={it.key}>
                    <td className="p-3">
                      <Link href={editHref(it)} className="font-semibold hover:text-brand">{it.name}</Link>
                      <span className="block text-xs text-muted">{it.path}{it.active ? "" : " · đang ẩn"}</span>
                    </td>
                    <td className="p-3">
                      <div className="flex flex-wrap gap-1.5">
                        {s ? <span className="adm-badge" data-tone="ok">Đã tùy chỉnh</span> : <span className="adm-badge">Mặc định</span>}
                        {s && !s.robots_index && <span className="adm-badge" data-tone="danger">No Index</span>}
                        {s?.schema_json.trim() && <span className="adm-badge" data-tone="info">Schema riêng</span>}
                      </div>
                      {s?.seo_title && <span className="mt-1 block max-w-md truncate text-xs text-muted">{s.seo_title}</span>}
                    </td>
                    <td className="p-3"><div className="flex justify-end"><Link href={editHref(it)} className="btn btn-outline !min-h-9 !px-3">Sửa SEO</Link></div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      {(scope === "category" || scope === "product") && <Pagination page={Math.min(pageNo, pages)} pages={pages} basePath="/admin/seo" params={{ scope, q }} />}
    </div>
  );
}
