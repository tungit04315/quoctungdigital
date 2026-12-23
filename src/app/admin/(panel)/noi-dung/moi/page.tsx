import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { emptySeo } from "@/lib/seo-shared";
import { SITE } from "@/lib/config";
import { ContentForm } from "@/components/admin/ContentForm";
import { PageTitle } from "@/components/admin/PageTitle";

export const metadata: Metadata = { title: "Thêm trang nội dung" };

export default async function NewContentPage() {
  await requireAdmin();
  return (
    <div className="space-y-5">
      <PageTitle title="Thêm trang nội dung" desc="Nhập nội dung, SEO và Schema JSON cho trang mới." />
      <ContentForm bodyHtml="" seo={emptySeo()} siteUrl={SITE.url} />
    </div>
  );
}
