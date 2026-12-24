import { AdminShell, type NavGroup } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth";
import { db, firebaseEnabled } from "@/lib/cms/firebase";
import { COLLECTIONS } from "@/lib/cms/schema";
import { SITE } from "@/lib/config";

export default async function CmsLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  const newContacts = firebaseEnabled() ? (await db().collection("contacts").where("status", "==", "new").count().get()).data().count : 0;
  const groups: NavGroup[] = [
    { title: "Trang chủ", items: [
      { href: "/admin/khoi", label: "Khối & nội dung", icon: "window" },
      { href: "/admin/cau-hinh", label: "Cấu hình chung", icon: "settings" },
    ] },
    { title: "Danh sách", items: Object.entries(COLLECTIONS).map(([k, c]) => ({ href: `/admin/${k}`, label: c.label, icon: "file" as const })) },
    { title: "Khách hàng", items: [{ href: "/admin/yeu-cau", label: "Yêu cầu tư vấn", icon: "message", badge: newContacts }] },
  ];
  return (
    <AdminShell brand={SITE.name} user={user} groups={groups} newContacts={newContacts}>
      {children}
    </AdminShell>
  );
}
