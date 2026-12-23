"use client";

import { useCallback, useEffect, useRef, useSyncExternalStore } from "react";
import { installToastBridge } from "./toast-bridge";
import { getServerSnapshot, getSnapshot, subscribe, toast, type ToastItem, type ToastKind } from "./toast-store";
import "./toast.css";

const ICONS: Record<ToastKind, React.ReactNode> = {
  success: <><circle cx="12" cy="12" r="10" /><path d="M8 12.5l3 3 5-6" /></>,
  error: <><circle cx="12" cy="12" r="10" /><path d="M15 9l-6 6M9 9l6 6" /></>,
  warning: <><path d="M10.3 3.9L1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" /><path d="M12 9v4M12 17h.01" /></>,
  info: <><circle cx="12" cy="12" r="10" /><path d="M12 16v-4M12 8h.01" /></>,
};

function ToastView({ t }: { t: ToastItem }) {
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startedAt = useRef(0);
  const remaining = useRef(t.ttl);

  const start = useCallback(() => {
    if (timer.current) return;
    startedAt.current = Date.now();
    timer.current = setTimeout(() => toast.dismiss(t.id), remaining.current);
  }, [t.id]);
  const pause = useCallback(() => {
    if (!timer.current) return;
    clearTimeout(timer.current);
    timer.current = null;
    remaining.current = Math.max(1500, remaining.current - (Date.now() - startedAt.current));
  }, []);

  useEffect(() => {
    start();
    return () => { if (timer.current) { clearTimeout(timer.current); timer.current = null; } };
  }, [start]);

  const urgent = t.kind === "error" || t.kind === "warning";
  return (
    <div className={`tm-toast is-${t.kind}`} role={urgent ? "alert" : "status"} onMouseEnter={pause} onMouseLeave={start} onFocus={pause} onBlur={start}>
      <svg className="tm-toast-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{ICONS[t.kind]}</svg>
      <p className="tm-toast-body">
        {t.text}
        {t.href && <a href={t.href}>{t.hrefLabel ?? "Xem"}</a>}
      </p>
      <button type="button" className="tm-toast-x" aria-label="Đóng thông báo" onClick={() => toast.dismiss(t.id)}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" /></svg>
      </button>
    </div>
  );
}

/**
 * Khung hiển thị popup thông báo (thành công / lỗi / cảnh báo / thông tin) cho toàn website.
 * Đặt một lần ở layout gốc. Dùng Popover API để luôn nổi trên cả hộp thoại <dialog>; trình duyệt cũ hơn dùng z-index.
 */
export function Toaster() {
  const list = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const box = useRef<(HTMLDivElement & { showPopover?: () => void; hidePopover?: () => void }) | null>(null);

  useEffect(() => installToastBridge(), []);

  useEffect(() => {
    const el = box.current;
    if (!el || typeof el.showPopover !== "function") return;
    try { if (list.length) el.showPopover(); else el.hidePopover?.(); } catch { /* đã ở đúng trạng thái */ }
  }, [list]);

  return (
    <div ref={box} className="tm-toasts" popover="manual" aria-label="Thông báo">
      {list.map((t) => <ToastView key={t.id} t={t} />)}
    </div>
  );
}
