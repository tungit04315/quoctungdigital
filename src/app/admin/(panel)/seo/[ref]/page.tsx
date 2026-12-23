import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { getSeo } from "@/lib/seo";
import { emptySeo, getSystemRoute } from "@/lib/seo-shared";
import { SeoEditor } from "@/components/admin/SeoEditor";
import { CrumbLabel } from "@/components/admin/CrumbLabel";
import { PageTitle } from "@/components/admin/PageTitle";

export const metadata: Metadata = { title: "Sửa SEO trang" };
type Props = { params: Promise<{ ref: string }> };

/** `ref` có dạng "<loại>.<khóa>", ví dụ route.home, category.12, product.45. */
export default async function EditSeoPage({ params }: Props) {
  await requireAdmin();
  const { ref } = await params;
  const dot = ref.indexOf(".");
  const scope = ref.slice(0, dot);
  const key = ref.slice(dot + 1);
  const db = getDb();
  let name = ""; let path = ""; let description = "";
  if (scope === "route") {
    const r = getSystemRoute(key);
    if (!r) notFound();
    name = r.label; path = r.path; description = r.description;
  } else if (scope === "category") {
    const c = db.prepare("SELECT name, slug, description FROM categories WHERE id = ?").get(Number(key)) as { name: string; slug: string; description: string } | undefined;
    if (!c) notFound();
    name = c.name; path = `/danh-muc/${c.slug}`; description = c.description;
  } else if (scope === "product") {
    const p = db.prepare("SELECT name, slug, short_desc FROM products WHERE id = ?").get(Number(key)) as { name: string; slug: string; short_desc: string } | undefined;
    if (!p) notFound();
    name = p.name; path = `/san-pham/${p.slug}`; description = p.short_desc;
  } else notFound();
  return (
    <div className="space-y-5">
      <CrumbLabel label={name} />
      <PageTitle title={`SEO: ${name}`} desc="Tiêu đề, mô tả, robots và Schema JSON cho trang này." />
      <SeoEditor key={ref} scope={scope} id={key} name={name} path={path} description={description} seo={getSeo(scope, key) ?? emptySeo()} />
    </div>
  );
}
