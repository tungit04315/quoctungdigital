/* eslint-disable @next/next/no-img-element -- ảnh Cloudinary đã tối ưu sẵn */
"use client";
import { useEffect, useRef } from "react";
import BackToTop from "./BackToTop";

/** Đếm lượt xem, nút lên đầu trang và popup quảng cáo (mỗi phiên một lần). */
export default function SiteExtras({ popup }: { popup?: { image: string; title: string; link: string } }) {
  const dlg = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const seen = (k: string) => {
      try { if (sessionStorage.getItem(k)) return true; sessionStorage.setItem(k, "1"); } catch {}
      return false;
    };
    if (!seen(`view:${location.pathname}`)) fetch("/api/view", { method: "POST", keepalive: true }).catch(() => {});
    if (dlg.current && !dlg.current.open && !seen("popup")) dlg.current.showModal();
  }, []);
  if (!popup) return <BackToTop />;
  const body = (
    <>
      {popup.image && <img src={popup.image} alt={popup.title} className="max-h-[70vh] w-full object-contain" />}
      {popup.title && <p className="p-4 text-center text-lg font-bold text-navy">{popup.title}</p>}
    </>
  );
  return (
    <>
    <BackToTop />
      <dialog ref={dlg} className="m-auto w-[min(92vw,480px)] rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-black/60" aria-label={popup.title || "Quảng cáo"}>
        <button type="button" onClick={() => dlg.current?.close()} aria-label="Đóng" className="absolute right-2 top-2 h-9 w-9 rounded-full bg-black/60 text-xl text-white">×</button>
        {popup.link ? <a href={popup.link}>{body}</a> : body}
      </dialog>
    </>
  );
}
