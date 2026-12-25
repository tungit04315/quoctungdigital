import { SettingsPage, settingsMetadata } from "@/components/cms/SettingsPage";

export const metadata = settingsMetadata("cau-hinh");

export default function Page() {
  return <SettingsPage group="cau-hinh" />;
}
