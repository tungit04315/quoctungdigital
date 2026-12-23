"use client";

import { useRef, useState } from "react";
import { IMAGE_ACCEPT } from "./imageTools";

/** Vùng kéo-thả ảnh: "Kéo và thả hình vào đây – Hoặc – Chọn hình". Chỉ chuyển danh sách tệp cho component cha. */
export function ImageDrop({
  onFiles, multiple = false, id, hint, compact = false,
}: { onFiles: (files: File[]) => void; multiple?: boolean; id: string; hint?: string; compact?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const take = (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
    if (input.current) input.current.value = "";
  };
  return (
    <div
      className={`adm-drop ${over ? "is-over" : ""} ${compact ? "is-compact" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }}
    >
      <svg width={compact ? 34 : 46} height={compact ? 34 : 46} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 18a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9.5 4 4 0 0 1 17.5 18" /><path d="M12 12v8M9 15l3-3 3 3" /></svg>
      <p className="adm-drop-title">Kéo và thả hình vào đây</p>
      <p className="text-xs text-muted">Hoặc</p>
      <label htmlFor={id} className="btn btn-outline !min-h-9 cursor-pointer !px-4 text-sm text-brand">Chọn hình</label>
      <input ref={input} id={id} type="file" accept={IMAGE_ACCEPT} multiple={multiple} className="sr-only" onChange={(e) => take(e.target.files)} />
      {hint && <p className="mt-1 text-xs font-semibold text-muted">{hint}</p>}
    </div>
  );
}
