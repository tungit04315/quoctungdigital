import { SettingsPage, settingsMetadata } from "@/components/cms/SettingsPage";

export const metadata = settingsMetadata("popup");

export default function Page() {
  return <SettingsPage group="popup" />;
}
