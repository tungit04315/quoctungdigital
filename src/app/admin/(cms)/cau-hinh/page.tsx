import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/PageTitle";
import { CmsForm } from "@/components/cms/CmsForm";
import { FieldInput } from "@/components/cms/FieldInput";
import { NotConfigured } from "@/components/cms/NotConfigured";
import { requireAdmin } from "@/lib/auth";
import { db, firebaseEnabled } from "@/lib/cms/firebase";
import { SETTINGS } from "@/lib/cms/schema";
import { SITE } from "@/lib/config";

export const metadata: Metadata = { title: "Cấu hình chung" };
const DEFAULTS: Record<string, string> = { phone: SITE.phone, phoneDisplay: SITE.phoneDisplay, email: SITE.email, address: SITE.address, zalo: SITE.zalo };

export default async function Settings() {
  await requireAdmin();
  if (!firebaseEnabled()) return <NotConfigured />;
  const saved = (await db().collection("config").doc("settings").get()).data() ?? {};
  return (
    <div className="space-y-4">
      <PageTitle title="Cấu hình chung" desc="Áp dụng cho toàn bộ website. Để trống sẽ dùng giá trị mặc định." />
      <CmsForm kind="settings" key={JSON.stringify(saved)}>
        {SETTINGS.map((f) => <FieldInput key={f.name} field={f} value={saved[f.name] ?? DEFAULTS[f.name]} />)}
      </CmsForm>
    </div>
  );
}
