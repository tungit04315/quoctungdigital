import Link from "next/link";
import { PageTitle } from "@/components/admin/PageTitle";
import { requireAdmin } from "@/lib/auth";
import { COLLECTIONS } from "@/lib/cms/schema";

export default async function Dashboard() {
  await requireAdmin();
  const cards = [
    { href: "/admin/khoi", label: "Khối & nội dung", desc: "Sửa chữ, ảnh, ẩn/hiện và sắp xếp các khối trang chủ." },
    { href: "/admin/cau-hinh", label: "Cấu hình chung", desc: "Điện thoại, email, địa chỉ, mạng xã hội, logo, SEO." },
    ...Object.entries(COLLECTIONS).map(([k, c]) => ({ href: `/admin/${k}`, label: c.label, desc: c.desc })),
    { href: "/admin/yeu-cau", label: "Yêu cầu tư vấn", desc: "Khách gửi từ form trên website." },
  ];
  return (
    <div className="space-y-4">
      <PageTitle title="Tổng quan" desc="Chọn mục cần cập nhật." />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <li key={c.href}><Link href={c.href} className="card block h-full p-4"><p className="font-bold text-navy">{c.label}</p><p className="mt-1 text-sm text-muted">{c.desc}</p></Link></li>
        ))}
      </ul>
    </div>
  );
}
