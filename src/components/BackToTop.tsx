"use client";
import { useEffect, useRef, useState } from "react";
import "./BackToTop.css";

/** Nút nổi "Lên đầu trang": vòng tròn đỏ đầy dần theo độ cuộn. */
export default function BackToTop() {
  const ring = useRef<SVGCircleElement>(null);
  const [show, setShow] = useState(false);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      ring.current?.style.setProperty("stroke-dashoffset", String(1 - p));
      setShow(window.scrollY > 300);
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Trang chủ có hiệu ứng cuộn riêng (main.js bắt [data-hm-totop]); trang khác cuộn bằng trình duyệt.
  const toTop = () => { if (!document.getElementById("hm-main")) window.scrollTo({ top: 0, behavior: "smooth" }); };

  return (
    <button type="button" data-hm-totop="" onClick={toTop} aria-label="Lên đầu trang" title="Lên đầu trang"
      className={show ? "qt-top is-show" : "qt-top"}>
      <svg viewBox="0 0 56 56" aria-hidden="true">
        <circle ref={ring} className="qt-top__ring" cx="28" cy="28" r="25" pathLength={1} />
        <path className="qt-top__arrow" d="M21 28l7-7 7 7M21 37l7-7 7 7" />
      </svg>
    </button>
  );
}
