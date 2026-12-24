import Home from "@/components/home/Home";
import HomeScripts from "@/components/home/HomeScripts";

const NOTES: Record<string, string> = {
  ok: "Đã gửi yêu cầu. Chúng tôi sẽ liên hệ lại với bạn.",
  loi: "Vui lòng nhập đủ họ tên và số điện thoại hợp lệ.",
  cho: "Bạn gửi quá nhiều lần. Vui lòng thử lại sau.",
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ gui?: string }> }) {
  const { gui } = await searchParams;
  return (
    <>
      <link rel="stylesheet" href="/home/home.css" precedence="default" />
      <Home />
      {gui && NOTES[gui] && (
        <p role="status" className="fixed inset-x-4 top-24 z-[9999] mx-auto max-w-md rounded-xl bg-black p-4 text-center text-white shadow-xl">
          {NOTES[gui]}
        </p>
      )}
      <HomeScripts />
    </>
  );
}
