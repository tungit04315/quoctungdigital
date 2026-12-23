import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getPopup } from "@/lib/settings";
import { PopupForm } from "@/components/admin/SettingsForms";
import { PageTitle } from "@/components/admin/PageTitle";

export const metadata: Metadata = { title: "Cấu hình popup" };

export default async function Page() {
  await requireAdmin();
  return (
    <div className="space-y-5">
      <PageTitle title="Cấu hình popup quảng cáo" desc="Popup hiển thị khi khách vào website bán hàng." />
      <PopupForm p={getPopup()} />
    </div>
  );
}
