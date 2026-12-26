import ContactPopup from "@/components/home/ContactPopup";
import Home, { renderBlock } from "@/components/home/Home";
import HeroFx from "@/components/home/HeroFx";
import HomeScripts from "@/components/home/HomeScripts";
import "@/components/home/fx.css";
import SiteExtras from "@/components/SiteExtras";
import { getContent } from "@/lib/cms/content";
import { findAll, textOf } from "@/lib/cms/tree";
import { SITE } from "@/lib/config";

const NOTES: Record<string, string> = {
  ok: "Đã gửi yêu cầu. Chúng tôi sẽ liên hệ lại với bạn.",
  loi: "Chưa gửi được. Vui lòng kiểm tra họ tên, số điện thoại hoặc gọi trực tiếp cho chúng tôi.",
  cho: "Bạn gửi quá nhiều lần. Vui lòng thử lại sau.",
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ gui?: string }> }) {
  const [{ gui }, content] = await Promise.all([searchParams, getContent()]);
  const c = content.settings;
  // Dùng đúng danh sách dịch vụ của form liên hệ cuối trang.
  const services = findAll(renderBlock("contact", content), (e) => e.type === "option" && e.props.value !== "0").map((e) => textOf(e).trim());
  return (
    <>
      <link rel="stylesheet" href="/home/home.css" precedence="default" />
      <Home content={content} />
      {gui && NOTES[gui] && (
        <p role="status" className="fixed inset-x-4 top-24 z-[9999] mx-auto max-w-md rounded-xl bg-black p-4 text-center text-white shadow-xl">
          {NOTES[gui]}
        </p>
      )}
      <HomeScripts />
      <HeroFx />
      <ContactPopup services={services} phone={c.phone || SITE.phone} zalo={c.zalo || SITE.zalo} />
      <SiteExtras popup={c.popupOn && (c.popupImage || c.popupTitle) ? { image: c.popupImage || "", title: c.popupTitle || "", link: /^https:\/\//i.test(c.popupLink || "") ? c.popupLink : "" } : undefined} />
    </>
  );
}
