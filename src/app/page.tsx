import Home from "@/components/home/Home";
import HomeScripts from "@/components/home/HomeScripts";
import { getContent } from "@/lib/cms/content";

const NOTES: Record<string, string> = {
  ok: "Đã gửi yêu cầu. Chúng tôi sẽ liên hệ lại với bạn.",
  loi: "Chưa gửi được. Vui lòng kiểm tra họ tên, số điện thoại hoặc gọi trực tiếp cho chúng tôi.",
  cho: "Bạn gửi quá nhiều lần. Vui lòng thử lại sau.",
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ gui?: string }> }) {
  const [{ gui }, content] = await Promise.all([searchParams, getContent()]);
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
    </>
  );
}
