import { redirect } from "next/navigation";
import { AdminShell, type NavGroup } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth";
import { db, firebaseEnabled } from "@/lib/cms/firebase";
import { SITE } from "@/lib/config";

export default async function CmsLayout({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  if (!firebaseEnabled()) redirect("/admin");
  const newContacts = (await db().collection("contacts").where("status", "==", "new").count().get()).data().count;
  const groups: NavGroup[] = [
    { title: "Nội dung trang chủ", items: [{ href: "/admin/dich-vu", label: "Dịch vụ", icon: "file" }] },
    { title: "Khách hàng", items: [{ href: "/admin/yeu-cau", label: "Yêu cầu tư vấn", icon: "message", badge: newContacts }] },
  ];
  return (
    <AdminShell shop={false} brand={SITE.name} user={{ name: user.name, email: user.email }} groups={groups} alerts={{ pendingOrders: 0, newContacts }}>
      {children}
    </AdminShell>
  );
}
