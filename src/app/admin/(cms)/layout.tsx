import { AdminShell, type NavGroup } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth";
import { getContent } from "@/lib/cms/content";
import { db, firebaseEnabled } from "@/lib/cms/firebase";
import { COLLECTIONS } from "@/lib/cms/schema";
import { SITE } from "@/lib/config";

const list = (k: string) => ({ href: `/admin/${k}`, label: COLLECTIONS[k].label });

export default async function CmsLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const enabled = firebaseEnabled();
  const { favicon } = (await getContent()).settings;
  const [count, profile] = enabled
    ? await Promise.all([db().collection("contacts").where("status", "==", "new").count().get(), db().collection("config").doc("profile").get()])
    : [null, null];
  const newContacts = count?.data().count ?? 0;
  const p = profile?.data();
  const groups: NavGroup[] = [
    { title: "Tổng quan", items: [{ href: "/admin", label: "Bảng điều khiển", icon: "dashboard" }] },
    { title: "Trang chủ", items: [
      { href: "/admin/khoi", label: "Khối & nội dung", icon: "window" },
      { href: "/admin/menu", label: "Menu", icon: "menu" },
    ] },
    { title: "Nội dung", items: [
      { href: "/admin/services", label: "Dịch vụ", icon: "product" },
      { href: "/admin/projects", label: "Dự án", icon: "chart" },
      { href: "#gia", label: "Bảng giá", icon: "tags", children: [list("packageGroups"), list("packages")] },
      { href: "#tin", label: "Tin tức", icon: "file", children: [list("newsCategories"), list("posts")] },
      { href: "#anh", label: "Hình ảnh & đối tác", icon: "image", children: [list("feedback"), list("partners"), list("showcase"), list("customers")] },
    ] },
    { title: "Khách hàng", items: [{ href: "/admin/yeu-cau", label: "Yêu cầu tư vấn", icon: "message", badge: newContacts }] },
    { title: "Tiện ích & cấu hình", items: [
      { href: "/admin/giao-dien", label: "Logo & Favicon", icon: "globe" },
      { href: "/admin/popup", label: "Popup quảng cáo", icon: "window" },
      { href: "/admin/hotline", label: "Điện thoại", icon: "call" },
      { href: "/admin/mang-xa-hoi", label: "Mạng xã hội", icon: "share" },
      { href: "/admin/seo", label: "SEO các trang", icon: "search" },
      { href: "/admin/cau-hinh", label: "Cấu hình chung", icon: "settings" },
    ] },
  ];
  return (
    <AdminShell brand={SITE.name} user={{ name: String(p?.name || user.name), email: user.email, avatar: String(p?.avatar || "") }} groups={groups} newContacts={newContacts} favicon={favicon}>
      {children}
    </AdminShell>
  );
}
