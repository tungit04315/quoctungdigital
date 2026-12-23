import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getSocial } from "@/lib/settings";
import { SocialSettings } from "@/components/admin/SocialSettings";
import { PageTitle } from "@/components/admin/PageTitle";

export const metadata: Metadata = { title: "Cấu hình mạng xã hội" };

export default async function Page() {
  await requireAdmin();
  return (
    <div className="space-y-5">
      <PageTitle title="Cấu hình mạng xã hội" desc="Nút liên hệ nhanh nổi trên website: 7 kiểu hiển thị, hiệu ứng thu hút, vị trí trái/phải, mở sẵn hoặc đóng, kèm xem trước trực tiếp." />
      <SocialSettings s={getSocial()} />
    </div>
  );
}
