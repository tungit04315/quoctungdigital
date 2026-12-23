"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cropSquare, loadImage } from "./imageTools";
import { toast } from "@/components/toast/toast-store";

const VIEW = 320; // cạnh khung xem (px)

/**
 * Trình chỉnh ảnh đại diện: cắt vuông có thể kéo để di chuyển, thanh trượt phóng to, xuất ra 800×800.
 * Ảnh từ liên kết ngoài (không cho phép đọc pixel) sẽ báo lỗi và gợi ý tải ảnh lên.
 */
export function ImageEditor({ src, onApply, onClose }: { src: string; onApply: (f: File) => void; onClose: () => void }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [err, setErr] = useState("");
  useEffect(() => { if (err) toast.error(err); }, [err]);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 }); // vị trí góc trái-trên ảnh trong khung (px)
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const [busy, setBusy] = useState(false);

  // Kích thước ảnh hiển thị khi zoom = 1: phủ kín khung vuông (cover).
  const base = img ? VIEW / Math.min(img.naturalWidth, img.naturalHeight) : 1;
  const w = img ? img.naturalWidth * base * zoom : VIEW;
  const h = img ? img.naturalHeight * base * zoom : VIEW;
  const clamp = useCallback((x: number, y: number, ww: number, hh: number) => ({ x: Math.min(0, Math.max(VIEW - ww, x)), y: Math.min(0, Math.max(VIEW - hh, y)) }), []);

  useEffect(() => {
    dlg.current?.showModal();
    let alive = true;
    loadImage(src, !src.startsWith("blob:") && !src.startsWith("/")).then((i) => {
      if (!alive) return;
      const b = VIEW / Math.min(i.naturalWidth, i.naturalHeight);
      setImg(i);
      setPos({ x: (VIEW - i.naturalWidth * b) / 2, y: (VIEW - i.naturalHeight * b) / 2 });
    }).catch(() => alive && setErr("Không mở được ảnh để chỉnh sửa. Hãy tải ảnh từ máy lên."));
    return () => { alive = false; };
  }, [src]);

  const changeZoom = (z: number) => {
    // Phóng to quanh tâm khung.
    const nw = (img?.naturalWidth ?? 1) * base * z, nh = (img?.naturalHeight ?? 1) * base * z;
    const cx = (VIEW / 2 - pos.x) / w, cy = (VIEW / 2 - pos.y) / h;
    setZoom(z);
    setPos(clamp(VIEW / 2 - cx * nw, VIEW / 2 - cy * nh, nw, nh));
  };

  const apply = async () => {
    if (!img) return;
    setBusy(true);
    try {
      const k = img.naturalWidth * base * zoom / img.naturalWidth; // px hiển thị / px gốc
      const f = await cropSquare(img, -pos.x / k, -pos.y / k, VIEW / k, 800);
      onApply(f);
    } catch { setErr("Không xuất được ảnh (ảnh từ liên kết ngoài bị chặn). Hãy tải ảnh từ máy lên."); setBusy(false); }
  };

  return (
    <dialog ref={dlg} className="adm-dialog" aria-label="Chỉnh sửa ảnh" onClose={onClose}>
      <div className="p-5">
        <h2 className="font-bold text-navy">Chỉnh sửa ảnh đại diện</h2>
        <p className="mt-1 text-xs text-muted">Kéo ảnh để di chuyển, dùng thanh trượt để phóng to. Ảnh xuất ra 800 × 800 px.</p>
        {err ? <p role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-danger">{err}</p> : (
          <div className="mt-4 flex flex-col items-center gap-4">
            <div
              className="relative touch-none select-none overflow-hidden rounded-xl border border-line bg-white" style={{ width: VIEW, height: VIEW, cursor: "grab" }}
              onPointerDown={(e) => { (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y }; }}
              onPointerMove={(e) => { const d = drag.current; if (d) setPos(clamp(d.px + e.clientX - d.x, d.py + e.clientY - d.y, w, h)); }}
              onPointerUp={() => { drag.current = null; }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {img && <img src={img.src} alt="" draggable={false} style={{ position: "absolute", left: pos.x, top: pos.y, width: w, height: h, maxWidth: "none" }} />}
            </div>
            <label className="flex w-full items-center gap-3 text-sm font-semibold">Thu phóng
              <input type="range" min={1} max={3} step={0.01} value={zoom} onChange={(e) => changeZoom(Number(e.target.value))} className="flex-1 accent-[#ff5a1f]" aria-label="Phóng to" disabled={!img} />
            </label>
          </div>
        )}
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn btn-outline" onClick={() => dlg.current?.close()}>Hủy bỏ</button>
          {!err && <button type="button" className="btn btn-primary" onClick={apply} disabled={!img || busy}>Áp dụng</button>}
        </div>
      </div>
    </dialog>
  );
}
