import { redirect } from "next/navigation";
import { clientKey, rateLimit } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { SITE } from "@/lib/config";

// Sửa danh sách bên dưới theo dịch vụ thật của bạn.
const SERVICES = [
  { title: "Quảng cáo Facebook", text: "Lên kế hoạch, thiết lập và tối ưu chiến dịch theo ngân sách." },
  { title: "Quảng cáo Google", text: "Tiếp cận khách hàng đang chủ động tìm kiếm dịch vụ của bạn." },
  { title: "SEO website", text: "Cải thiện nội dung và cấu trúc để website dễ được tìm thấy." },
  { title: "Thiết kế website", text: "Website rõ ràng, hiển thị tốt trên điện thoại và máy tính." },
  { title: "Quản lý fanpage", text: "Xây dựng lịch nội dung và chăm sóc trang đều đặn." },
  { title: "Thiết kế hình ảnh", text: "Ấn phẩm quảng cáo đồng bộ với nhận diện thương hiệu." },
];
const STEPS = ["Tiếp nhận nhu cầu", "Tư vấn và báo giá", "Triển khai", "Báo cáo kết quả"];

async function sendContact(form: FormData) {
  "use server";
  const get = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const name = get("name", 80), phone = get("phone", 20), message = get("message", 1000);
  if (!name || !/^[\d\s.+-]{8,}$/.test(phone) || !message) redirect("/?gui=loi#lien-he");
  if (!rateLimit(`contact:${await clientKey()}`, 5, 600_000)) redirect("/?gui=cho#lien-he");
  getDb().prepare("INSERT INTO contacts (name, phone, message) VALUES (?, ?, ?)").run(name, phone, message);
  redirect("/?gui=ok#lien-he");
}

const NOTES: Record<string, string> = {
  ok: "Đã gửi yêu cầu. Chúng tôi sẽ liên hệ lại với bạn.",
  loi: "Vui lòng nhập đủ họ tên, số điện thoại hợp lệ và nội dung.",
  cho: "Bạn gửi quá nhiều lần. Vui lòng thử lại sau.",
};

export default async function HomePage({ searchParams }: { searchParams: Promise<{ gui?: string }> }) {
  const { gui } = await searchParams;
  const wrap = "mx-auto w-full max-w-6xl px-4";
  return (
    <>
      <header className="border-b border-line">
        <nav className={`${wrap} flex flex-wrap items-center justify-between gap-3 py-4`}>
          <a href="/" className="text-xl font-bold text-navy">{SITE.name}</a>
          <div className="flex gap-5 text-sm">
            <a href="#dich-vu">Dịch vụ</a>
            <a href="#quy-trinh">Quy trình</a>
            <a href="#lien-he">Liên hệ</a>
          </div>
        </nav>
      </header>
      <main>
        <section className="bg-navy py-20 text-white">
          <div className={wrap}>
            <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">Marketing online cho doanh nghiệp của bạn</h1>
            <p className="mt-4 max-w-xl text-lg opacity-80">{SITE.name} tư vấn và triển khai theo mục tiêu, ngân sách của từng khách hàng.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a className="btn btn-primary" href={`tel:${SITE.phone}`}>Gọi {SITE.phoneDisplay}</a>
              <a className="btn btn-outline bg-white text-ink" href={SITE.zalo}>Nhắn Zalo</a>
            </div>
          </div>
        </section>
        <section id="dich-vu" className={`${wrap} py-16`}>
          <h2 className="text-3xl font-bold">Dịch vụ</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s) => (
              <article key={s.title} className="card p-6">
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-muted">{s.text}</p>
              </article>
            ))}
          </div>
        </section>
        <section id="quy-trinh" className="bg-surface py-16">
          <div className={wrap}>
            <h2 className="text-3xl font-bold">Quy trình làm việc</h2>
            <ol className="mt-8 grid gap-4 sm:grid-cols-4">
              {STEPS.map((s, i) => (
                <li key={s} className="border-t-4 border-brand pt-3">
                  <span className="text-sm text-muted">Bước {i + 1}</span>
                  <p className="font-semibold">{s}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section id="lien-he" className={`${wrap} grid gap-10 py-16 md:grid-cols-2`}>
          <div>
            <h2 className="text-3xl font-bold">Liên hệ</h2>
            <p className="mt-4">Điện thoại, Zalo: {SITE.phoneDisplay}</p>
            <p>Email: <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
            <p>Địa chỉ: {SITE.address}</p>
            <p>Giờ làm việc: 24h</p>
          </div>
          <form action={sendContact} className="grid gap-3">
            {gui && NOTES[gui] && <p role="status" className="card p-3">{NOTES[gui]}</p>}
            <label className="label">Họ tên<input className="input mt-1" name="name" required maxLength={80} /></label>
            <label className="label">Số điện thoại<input className="input mt-1" name="phone" type="tel" required maxLength={20} /></label>
            <label className="label">Nội dung<textarea className="input mt-1" name="message" rows={4} required maxLength={1000} /></label>
            <button className="btn btn-primary">Gửi yêu cầu</button>
          </form>
        </section>
      </main>
      <footer className="bg-navy py-6 text-sm text-white">
        <p className={wrap}>© {new Date().getFullYear()} {SITE.name}</p>
      </footer>
    </>
  );
}
