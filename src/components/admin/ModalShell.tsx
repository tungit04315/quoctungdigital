"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import "./dialogs.css";

/**
 * Khung hộp thoại dùng chung cho trang quản trị (hộp thoại ảnh, kho ảnh).
 * Hiển thị qua portal để không bị cắt bởi vùng soạn thảo; Esc chỉ đóng hộp thoại trên cùng; Tab xoay vòng trong hộp thoại.
 */
export function ModalShell({ title, onClose, children, footer, width = 560, level = 1, light = false }: {
  title: string; onClose: () => void; children: ReactNode; footer?: ReactNode; width?: number; level?: 1 | 2; light?: boolean;
}) {
  const box = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    box.current?.focus();
    return () => { prev?.focus?.(); };
  }, []);

  if (typeof document === "undefined") return null;

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.stopPropagation(); onClose(); return; }
    if (e.key !== "Tab" || !box.current) return;
    const f = [...box.current.querySelectorAll<HTMLElement>('button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((n) => n.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === box.current)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  return createPortal(
    <div className={`mdl-backdrop mdl-l${level}${light ? " is-light" : ""}`} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={box} className="mdl" style={{ maxWidth: width }} role="dialog" aria-modal="true" aria-labelledby={titleId} tabIndex={-1} onKeyDown={onKeyDown}>
        <div className="mdl-head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="mdl-x" aria-label="Đóng" onClick={onClose}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="mdl-body">{children}</div>
        {footer && <div className="mdl-foot">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}
