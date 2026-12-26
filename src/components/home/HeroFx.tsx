"use client";
import { useEffect } from "react";

/** Hiệu ứng banner: lưới sáng theo chuột, nét bút bám theo chữ đang đổi. */
export default function HeroFx() {
  useEffect(() => {
    const hero = document.getElementById("hm-hero");
    const line = hero?.querySelector<SVGElement>(".qt-line");
    if (!hero || !line) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = hero.getBoundingClientRect();
      hero.style.setProperty("--x", `${e.clientX - r.left}px`);
      hero.style.setProperty("--y", `${e.clientY - r.top}px`);
      hero.classList.add("is-lit");
    };
    const leave = () => hero.classList.remove("is-lit");
    // Chữ đổi liên tục nên đo lại mỗi khung hình, chỉ khi banner còn trong màn hình.
    let frame = 0;
    const follow = () => {
      const word = hero.querySelector(".hm-rot--b");
      const row = word?.closest(".hm-split-line");
      if (word && row) {
        const h = hero.getBoundingClientRect(), w = word.getBoundingClientRect();
        line.style.transform = `translate(${w.left - h.left}px, ${row.getBoundingClientRect().bottom - h.top - 24}px)`;
        line.style.width = `${w.width}px`;
      }
      frame = requestAnimationFrame(follow);
    };
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) frame = requestAnimationFrame(follow);
    });
    seen.observe(hero);
    hero.addEventListener("pointermove", move);
    hero.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
    };
  }, []);
  return null;
}
