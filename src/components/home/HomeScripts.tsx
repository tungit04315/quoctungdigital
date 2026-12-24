"use client";
import { useEffect } from "react";

// Thứ tự quan trọng: thư viện (Lenis, GSAP) nạp trước main.js.
const FILES = ["lenis", "gsap", "scroll-trigger", "sphere", "epic", "main", "floor", "dock", "platform"];

export default function HomeScripts() {
  useEffect(() => {
    const w = window as unknown as { __hmLoaded?: boolean };
    if (w.__hmLoaded) return;
    w.__hmLoaded = true;
    document.documentElement.classList.add("hm-js");
    document.body.classList.add("hm-body");
    for (const name of FILES) {
      const s = document.createElement("script");
      s.src = `/home/js/${name}.js`;
      s.async = false; // tải song song, chạy đúng thứ tự
      document.body.appendChild(s);
    }
  }, []);
  return null;
}
