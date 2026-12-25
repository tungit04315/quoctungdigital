import { SettingsPage, settingsMetadata } from "@/components/cms/SettingsPage";

export const metadata = settingsMetadata("giao-dien");

export default function Page() {
  return <SettingsPage group="giao-dien" />;
}
