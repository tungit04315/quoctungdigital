import Link from "next/link";
import { PageTitle } from "@/components/admin/PageTitle";
import { NotConfigured } from "@/components/cms/NotConfigured";
import { requireAdmin } from "@/lib/auth";
import { listRows } from "@/lib/cms/content";
import { db, firebaseEnabled } from "@/lib/cms/firebase";
import { COLLECTIONS, DETAIL_PATHS } from "@/lib/cms/schema";

export const metadata = { title: "SEO các trang" };

export default async function SeoList() {
  await requireAdmin();
  if (!firebaseEnabled()) return <NotConfigured />;
  const [settings, ...lists] = await Promise.all([
    db().collection("config").doc("settings").get(),
    ...Object.keys(DETAIL_PATHS).map(async (slug) => (await listRows(slug)).map((r) => ({
      href: `/admin/${slug}/${r.id}`, name: String(r[COLLECTIONS[slug].title]), type: COLLECTIONS[slug].label,
      path: `/${DETAIL_PATHS[slug]}/${r.id}`, title: Boolean(r.seoTitle), desc: Boolean(r.seoDesc),
    }))),
  ]);
  const s = settings.data() ?? {};
  const rows = [{ href: "/admin/seo-trang-chu", name: "Trang chủ", type: "Trang chủ", path: "/", title: Boolean(s.seoTitle), desc: Boolean(s.seoDesc) }, ...lists.flat()];
  const badge = (ok: boolean) => <span className="adm-badge" data-tone={ok ? "ok" : "warn"}>{ok ? "Đã nhập" : "Mặc định"}</span>;
  return (
    <div className="space-y-4">
      <PageTitle title="SEO các trang" desc="Tiêu đề và mô tả hiển thị trên Google. Trang chưa nhập sẽ dùng nội dung mặc định." />
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-line bg-surface text-xs uppercase text-muted"><tr><th className="p-3">Trang</th><th className="p-3">Loại</th><th className="p-3">Tiêu đề SEO</th><th className="p-3">Mô tả SEO</th><th className="p-3 text-right">Thao tác</th></tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map((r) => (
              <tr key={r.href}>
                <td className="p-3"><p className="font-semibold">{r.name}</p><p className="text-xs text-muted">{r.path}</p></td>
                <td className="p-3 text-muted">{r.type}</td><td className="p-3">{badge(r.title)}</td><td className="p-3">{badge(r.desc)}</td>
                <td className="p-3 text-right"><Link href={r.href} className="btn btn-outline !min-h-9 !px-3">Sửa</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
