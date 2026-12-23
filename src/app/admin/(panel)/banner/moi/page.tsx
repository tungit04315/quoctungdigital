import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { isBannerPosition } from "@/lib/banner-shared";
import { BannerEditForm } from "@/components/admin/BannerEditForm";
import { PageTitle } from "@/components/admin/PageTitle";

export const metadata: Metadata = { title: "Thêm banner" };

export default async function NewBannerPage({ searchParams }: { searchParams: Promise<{ position?: string }> }) {
  await requireAdmin();
  const sp = await searchParams;
  return (
    <div className="space-y-5">
      <PageTitle title="Thêm banner" desc="Chọn vị trí, tải ảnh và nhập liên kết." />
      <BannerEditForm defaultPosition={isBannerPosition(sp.position ?? "") ? (sp.position as "slide" | "side1" | "side2") : "slide"} />
    </div>
  );
}
