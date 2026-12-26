import { PageTitle } from "@/components/admin/PageTitle";
import { requireAdmin } from "@/lib/auth";
import { db, firebaseEnabled } from "@/lib/cms/firebase";
import { SETTING_GROUPS } from "@/lib/cms/schema";
import { SITE } from "@/lib/config";
import { NotConfigured } from "./NotConfigured";
import { SettingsForm } from "./SettingsForm";

const DEFAULTS: Record<string, string> = { phone: SITE.phone, phoneDisplay: SITE.phoneDisplay, email: SITE.email, address: SITE.address, zalo: SITE.zalo, aiOn: "1" };

export const settingsMetadata = (group: string) => ({ title: SETTING_GROUPS[group].title });

export async function SettingsPage({ group }: { group: string }) {
  await requireAdmin();
  if (!firebaseEnabled()) return <NotConfigured />;
  const g = SETTING_GROUPS[group];
  const saved = (await db().collection("config").doc("settings").get()).data() ?? {};
  return (
    <div className="space-y-4">
      <PageTitle title={g.title} desc={g.desc} />
      <SettingsForm key={JSON.stringify(saved)} group={group} title={g.title} fields={g.fields} values={{ ...DEFAULTS, ...saved }} />
    </div>
  );
}
