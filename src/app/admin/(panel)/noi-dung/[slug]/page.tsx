import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getPageFull, pageBodyHtml } from "@/lib/pages";
import { getSeo } from "@/lib/seo";
import { emptySeo } from "@/lib/seo-shared";
import { SITE } from "@/lib/config";
import { ContentForm } from "@/components/admin/ContentForm";
import { CrumbLabel } from "@/components/admin/CrumbLabel";
import { PageTitle } from "@/components/admin/PageTitle";

export const metadata: Metadata = { title: "Sửa trang nội dung" };
type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ saved?: string }> };

export default async function EditContentPage({ params, searchParams }: Props) {
  await requireAdmin();
  const { slug } = await params;
  const sp = await searchParams;
  const page = getPageFull(slug);
  if (!page) notFound();
  return (
    <div className="space-y-5">
      <CrumbLabel label={page.title} />
      <PageTitle title={`Sửa: ${page.title}`} desc="Chỉnh nội dung, SEO và Schema JSON. Lưu xong hiển thị ngay trên website." />
      {sp.saved && <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-ok">Đã lưu trang.</p>}
      <ContentForm key={page.slug} page={page} bodyHtml={pageBodyHtml(page.content)} seo={getSeo("page", page.slug) ?? emptySeo()} siteUrl={SITE.url} />
    </div>
  );
}
