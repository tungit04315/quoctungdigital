import { SettingsPage, settingsMetadata } from "@/components/cms/SettingsPage";

export const metadata = settingsMetadata("seo-trang-chu");

export default function Page() {
  return <SettingsPage group="seo-trang-chu" />;
}
