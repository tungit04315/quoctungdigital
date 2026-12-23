import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-x py-20 text-center">
      <p className="text-6xl font-extrabold text-brand">404</p>
      <h1 className="mt-3 text-2xl font-extrabold text-navy">Không tìm thấy trang</h1>
      <p className="mt-2 text-muted">Trang bạn tìm không tồn tại hoặc đã được di chuyển.</p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/" className="btn btn-primary">Về trang chủ</Link>
        <Link href="/khuyen-mai" className="btn btn-outline">Xem khuyến mãi</Link>
      </div>
    </div>
  );
}
