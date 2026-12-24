import { redirect } from "next/navigation";
import { firebaseEnabled } from "@/lib/cms/firebase";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { SITE } from "@/lib/config";
import { AdminShell, type NavGroup } from "@/components/admin/AdminShell";

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  // Kiểm tra quyền ở layout; mỗi trang và mỗi server action cũng tự kiểm tra lại ở phía server.
  const user = await requireAdmin();
  if (firebaseEnabled()) redirect("/admin/dich-vu");
  const db = getDb();
  const avatar = (db.prepare("SELECT avatar FROM users WHERE id = ?").get(user.id) as { avatar: string } | undefined)?.avatar || "";
  const pendingOrders = (db.prepare("SELECT COUNT(*) AS n FROM orders WHERE status = 'pending'").get() as { n: number }).n;
  const newContacts = (db.prepare("SELECT COUNT(*) AS n FROM contacts WHERE status = 'new'").get() as { n: number }).n;

  const groups: NavGroup[] = [
    { title: "Tổng quan", items: [{ href: "/admin", label: "Bảng điều khiển", icon: "dashboard" }] },
    {
      title: "Bán hàng",
      items: [
        { href: "/admin/don-hang", label: "Đơn hàng", icon: "orders", badge: pendingOrders },
        { href: "/admin/van-chuyen", label: "Giao hàng & phí ship", icon: "globe" },
        { href: "/admin/thanh-toan", label: "Phương thức thanh toán", icon: "shield" },
        {
          href: "/admin/san-pham", label: "Sản phẩm", icon: "product",
          children: [
            { href: "/admin/danh-muc/cap-1", label: "Danh mục cấp 1" },
            { href: "/admin/danh-muc/cap-2", label: "Danh mục cấp 2" },
            { href: "/admin/danh-muc/cap-3", label: "Danh mục cấp 3" },
            { href: "/admin/san-pham", label: "Sản phẩm" },
            { href: "/admin/thuong-hieu", label: "Thương hiệu" },
          ],
        },
        { href: "/admin/banner", label: "Banner & slideshow", icon: "image" },
        { href: "/admin/khuyen-mai", label: "Mã giảm giá", icon: "promo" },
      ],
    },
    {
      title: "Khách hàng",
      items: [
        { href: "/admin/khach-hang", label: "Khách hàng", icon: "users" },
        { href: "/admin/lien-he", label: "Yêu cầu tư vấn", icon: "message", badge: newContacts },
      ],
    },
    {
      title: "Nội dung",
      items: [
        { href: "/admin/noi-dung", label: "Nội dung trang", icon: "file" },
        { href: "/admin/seo", label: "SEO các trang", icon: "search" },
      ],
    },
    {
      title: "Tiện ích & cấu hình",
      items: [
        { href: "/admin/giao-dien", label: "Logo, Favicon & Footer", icon: "globe" },
        { href: "/admin/popup", label: "Popup quảng cáo", icon: "window" },
        { href: "/admin/hotline", label: "Nút hotline", icon: "call" },
        { href: "/admin/mang-xa-hoi", label: "Nút mạng xã hội", icon: "share" },
        { href: "/admin/cau-hinh-chung", label: "Cấu hình chung", icon: "settings" },
      ],
    },
    { title: "Tài khoản", items: [{ href: "/admin/tai-khoan", label: "Tài khoản của tôi", icon: "user" }] },
  ];

  return (
    <AdminShell brand={SITE.name} user={{ name: user.name, email: user.email, avatar }} groups={groups} alerts={{ pendingOrders, newContacts }}>
      {children}
    </AdminShell>
  );
}
