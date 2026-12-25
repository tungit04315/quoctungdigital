"use client";

/** Quầng sáng đi theo con trỏ trong phần tử cha. */
export function LoginSpotlight() {
  return (
    <div className="fx-spot" aria-hidden="true" ref={(el) => {
      const host = el?.parentElement;
      if (!el || !host) return;
      const move = (e: PointerEvent) => {
        const r = host.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - r.left}px`);
        el.style.setProperty("--my", `${e.clientY - r.top}px`);
      };
      host.addEventListener("pointermove", move);
      return () => host.removeEventListener("pointermove", move);
    }} />
  );
}
