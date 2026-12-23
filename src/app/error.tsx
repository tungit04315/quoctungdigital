"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="container-x py-20 text-center">
      <h1 className="text-2xl font-extrabold text-navy">Đã có lỗi xảy ra</h1>
      <p className="mt-2 text-muted">Vui lòng thử lại. Nếu lỗi tiếp diễn, hãy gọi hotline để được hỗ trợ.</p>
      <button type="button" onClick={reset} className="btn btn-primary mt-6">Thử lại</button>
    </div>
  );
}
