import { SettingsPage, settingsMetadata } from "@/components/cms/SettingsPage";

export const metadata = settingsMetadata("mang-xa-hoi");

export default function Page() {
  return <SettingsPage group="mang-xa-hoi" />;
}
