import { SettingsPage, settingsMetadata } from "@/components/cms/SettingsPage";

export const metadata = settingsMetadata("hotline");

export default function Page() {
  return <SettingsPage group="hotline" />;
}
