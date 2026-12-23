import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getBranding } from "@/lib/settings";
import { BrandingForm } from "@/components/admin/BrandingForm";
import { PageTitle } from "@/components/admin/PageTitle";

export const metadata: Metadata = { title: "Logo, Favicon & Footer" };

export default async function BrandingPage() {
  await requireAdmin();
  return (
    <div className="space-y-5">
      <PageTitle title="Logo, Favicon & Footer" desc="Nhận diện thương hiệu và nội dung chân trang của website bán hàng." />
      <BrandingForm cfg={getBranding()} />
    </div>
  );
}
