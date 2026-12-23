import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getBannerById } from "@/lib/banners";
import { BannerEditForm } from "@/components/admin/BannerEditForm";
import { CrumbLabel } from "@/components/admin/CrumbLabel";
import { PageTitle } from "@/components/admin/PageTitle";

export const metadata: Metadata = { title: "Sửa banner" };
type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string }> };

export default async function EditBannerPage({ params, searchParams }: Props) {
  await requireAdmin();
  const { id } = await params;
  const sp = await searchParams;
  const n = Number(id);
  const banner = Number.isInteger(n) && n > 0 ? getBannerById(n) : undefined;
  if (!banner) notFound();
  return (
    <div className="space-y-5">
      <CrumbLabel label={banner.title} />
      <PageTitle title={`Sửa: ${banner.title}`} desc="Chỉnh vị trí, ảnh, liên kết và trạng thái hiển thị." />
      {sp.saved && <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-ok">Đã lưu banner.</p>}
      <BannerEditForm key={banner.id} banner={banner} />
    </div>
  );
}
