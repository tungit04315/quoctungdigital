"use client";

import { useId, useRef, useState } from "react";
import { Icon } from "./Icon";

/**
 * Nút gửi form có hộp thoại xác nhận (dùng cho thao tác xóa/hủy).
 * Thay cho window.confirm: hộp thoại đồng bộ giao diện, có thể thao tác bằng bàn phím (Esc để hủy).
 * Khi xác nhận, form chứa nút được gửi đi bằng requestSubmit() nên server action chạy như bình thường.
 */
export function ConfirmButton({
  message, children, title = "Xác nhận thao tác", confirmLabel = "Đồng ý",
  className = "btn btn-outline !min-h-9 !px-3 text-danger",
}: { message: string; children: React.ReactNode; title?: string; confirmLabel?: string; className?: string }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const [busy, setBusy] = useState(false);
  const tid = useId();

  return (
    <>
      <button ref={btn} type="button" className={className} onClick={() => dlg.current?.showModal()}>{children}</button>
      <dialog ref={dlg} className="adm-dialog m-auto" aria-labelledby={tid} onClose={() => setBusy(false)}>
        <div className="p-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-50 text-danger"><Icon name="alert" size={18} /></span>
            <div>
              <h2 id={tid} className="font-bold text-navy">{title}</h2>
              <p className="mt-1 text-sm text-muted">{message}</p>
            </div>
          </div>
          <div className="mt-5 flex justify-end gap-2">
            <button type="button" className="btn btn-outline" onClick={() => dlg.current?.close()}>Hủy bỏ</button>
            <button
              type="button" className="btn btn-danger" disabled={busy}
              onClick={() => { setBusy(true); btn.current?.form?.requestSubmit(); }}
            >{confirmLabel}</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
