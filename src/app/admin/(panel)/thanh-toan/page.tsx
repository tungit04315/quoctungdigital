import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getPayments } from "@/lib/checkout-settings";
import { PaymentForm } from "@/components/admin/PaymentForm";
import { PageTitle } from "@/components/admin/PageTitle";
import { CrumbLabel } from "@/components/admin/CrumbLabel";

export const metadata: Metadata = { title: "Phương thức thanh toán" };

export default async function Page() {
  await requireAdmin();
  return (
    <div className="space-y-5">
      <CrumbLabel label="Phương thức thanh toán" />
      <PageTitle title="Phương thức thanh toán" desc="Bật/tắt, đổi thứ tự và soạn nội dung hướng dẫn hiển thị khi khách chọn từng phương thức." />
      <PaymentForm methods={getPayments()} />
    </div>
  );
}
