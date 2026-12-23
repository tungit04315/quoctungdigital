"use client";

import { useEffect, useId, useRef, useState } from "react";
import { MediaBrowser } from "./MediaBrowser";
import { toast } from "@/components/toast/toast-store";
import { ModalShell } from "./ModalShell";

export type ImageAlign = "none" | "left" | "center" | "right";
export interface ImageValues { src: string; alt: string; width: number; height: number; align: ImageAlign; caption: boolean }

/** Địa chỉ ảnh hợp lệ: ảnh trong kho hoặc https:// (khớp bộ lọc HTML phía server). */
export const validImageSrc = (v: string) => /^\/uploads\/[a-f0-9]{24}\.(?:jpg|png|webp|gif|avif)$/.test(v) || /^https:\/\/[^\s"'<>]+$/i.test(v);

const MAX_PX = 4000;
const DEFAULT_MAX_W = 800;
const num = (s: string) => { const n = parseInt(s, 10); return Number.isFinite(n) && n > 0 ? n : 0; };

/** Hộp thoại "Thuộc tính của ảnh": địa chỉ, chú thích, kích thước (khóa tỷ lệ), vị trí, ảnh có chú thích; tab Tải lên và nút Duyệt máy chủ. */
export function ImageDialog({ initial, onOk, onCancel }: { initial?: ImageValues; onOk: (v: ImageValues) => void; onCancel: () => void }) {
  const uid = useId();
  const [tab, setTab] = useState<"info" | "upload">("info");
  const [src, setSrc] = useState(initial?.src ?? "");
  const [alt, setAlt] = useState(initial?.alt ?? "");
  const [w, setW] = useState(initial?.width ? String(initial.width) : "");
  const [h, setH] = useState(initial?.height ? String(initial.height) : "");
  const [lock, setLock] = useState(true);
  const [align, setAlign] = useState<ImageAlign>(initial?.align ?? "none");
  const [caption, setCaption] = useState(initial?.caption ?? false);
  const [natural, setNatural] = useState<{ w: number; h: number } | null>(null);
  const [error, setError] = useState("");
  const [browse, setBrowse] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const sizeTouched = useRef(!!(initial?.width || initial?.height));

  // Đọc kích thước gốc của ảnh để khóa tỷ lệ và để nút "đặt lại kích thước" hoạt động.
  useEffect(() => {
    if (!validImageSrc(src)) return;
    let alive = true;
    const img = new Image();
    img.onload = () => {
      if (!alive || !img.naturalWidth) return;
      setNatural({ w: img.naturalWidth, h: img.naturalHeight });
      if (!sizeTouched.current) {
        const cw = Math.min(img.naturalWidth, DEFAULT_MAX_W);
        setW(String(cw)); setH(String(Math.round((cw * img.naturalHeight) / img.naturalWidth)));
      }
    };
    img.onerror = () => { if (alive) setNatural(null); };
    img.src = src;
    return () => { alive = false; };
  }, [src]);

  const ratio = natural ? natural.w / natural.h : num(w) && num(h) ? num(w) / num(h) : 0;
  const onW = (v: string) => { sizeTouched.current = true; setW(v); if (lock && ratio && num(v)) setH(String(Math.round(num(v) / ratio))); };
  const onH = (v: string) => { sizeTouched.current = true; setH(v); if (lock && ratio && num(v)) setW(String(Math.round(num(v) * ratio))); };
  const resetSize = () => { if (!natural) return; sizeTouched.current = true; setW(String(natural.w)); setH(String(natural.h)); };

  const uploadFile = async () => {
    if (!file) { setError("Hãy chọn một ảnh từ máy của bạn."); return; }
    setUploading(true); setError("");
    const fd = new FormData();
    fd.append("file", file);
    try {
      const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const j = (await r.json()) as { url?: string; error?: string };
      if (!r.ok || !j.url) { setError(j.error ?? "Không tải được ảnh."); toast.error(j.error ?? "Không tải được ảnh."); }
      else { setSrc(j.url); setFile(null); setTab("info"); toast.success("Đã tải ảnh lên máy chủ."); if (!alt) setAlt(file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").slice(0, 100)); }
    } catch { setError("Không tải được ảnh. Kiểm tra kết nối rồi thử lại."); toast.error("Không tải được ảnh. Kiểm tra kết nối rồi thử lại."); }
    setUploading(false);
  };

  const submit = () => {
    const s = src.trim();
    if (!validImageSrc(s)) { setTab("info"); setError("Địa chỉ ảnh phải là ảnh trong kho (bấm “Duyệt máy chủ”) hoặc bắt đầu bằng https://"); return; }
    const wn = num(w), hn = num(h);
    if (wn > MAX_PX || hn > MAX_PX) { setTab("info"); setError(`Kích thước tối đa là ${MAX_PX} px.`); return; }
    onOk({ src: s, alt: alt.trim().slice(0, 200), width: wn, height: hn, align, caption });
  };

  const ids = { url: `${uid}-url`, alt: `${uid}-alt`, w: `${uid}-w`, h: `${uid}-h` };
  const POS: [ImageAlign, string][] = [["none", "Không"], ["left", "Trái"], ["center", "Giữa"], ["right", "Phải"]];

  return (
    <>
      <ModalShell
        title="Thuộc tính của ảnh" onClose={onCancel} width={520}
        footer={<><span className="mdl-spacer" /><button type="button" className="btn btn-outline" onClick={onCancel}>Bỏ qua</button><button type="button" className="btn btn-primary" onClick={submit} disabled={uploading}>Đồng ý</button></>}
      >
        <div className="imgd-tabs" role="tablist">
          <button type="button" role="tab" aria-selected={tab === "info"} className={tab === "info" ? "is-on" : ""} onClick={() => setTab("info")}>Thông tin của ảnh</button>
          <button type="button" role="tab" aria-selected={tab === "upload"} className={tab === "upload" ? "is-on" : ""} onClick={() => setTab("upload")}>Tải lên</button>
        </div>

        {tab === "info" ? (
          <div className="imgd-pane" role="tabpanel">
            <label className="label" htmlFor={ids.url}>URL</label>
            <div className="imgd-row">
              <input id={ids.url} className="input" autoFocus value={src} placeholder="/uploads/… hoặc https://…" onChange={(e) => { setSrc(e.target.value); setError(""); }} />
              <button type="button" className="btn btn-outline" onClick={() => setBrowse(true)}>Duyệt máy chủ</button>
            </div>
            {validImageSrc(src.trim()) && (
              <div className="imgd-preview">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src.trim()} alt="" />
              </div>
            )}

            <label className="label" htmlFor={ids.alt}>Chú thích ảnh</label>
            <input id={ids.alt} className="input" maxLength={200} value={alt} onChange={(e) => setAlt(e.target.value)} />
            <p className="imgd-hint">Mô tả ngắn nội dung ảnh, giúp người khiếm thị và công cụ tìm kiếm hiểu ảnh.</p>

            <div className="imgd-size">
              <div>
                <label className="label" htmlFor={ids.w}>Chiều rộng</label>
                <input id={ids.w} className="input" inputMode="numeric" maxLength={4} value={w} onChange={(e) => onW(e.target.value.replace(/\D/g, ""))} />
              </div>
              <div>
                <label className="label" htmlFor={ids.h}>Chiều cao</label>
                <input id={ids.h} className="input" inputMode="numeric" maxLength={4} value={h} onChange={(e) => onH(e.target.value.replace(/\D/g, ""))} />
              </div>
              <button type="button" className={`imgd-ico ${lock ? "is-on" : ""}`} aria-pressed={lock} title={lock ? "Đang khóa tỷ lệ" : "Đã mở khóa tỷ lệ"} aria-label="Khóa tỷ lệ" onClick={() => setLock((v) => !v)}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" />{lock ? <path d="M8 11V7a4 4 0 0 1 8 0v4" /> : <path d="M8 11V7a4 4 0 0 1 7.5-2" />}</svg>
              </button>
              <button type="button" className="imgd-ico" title="Đặt lại kích thước gốc" aria-label="Đặt lại kích thước gốc" disabled={!natural} onClick={resetSize}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></svg>
              </button>
            </div>

            <fieldset className="imgd-pos">
              <legend className="label">Vị trí</legend>
              {POS.map(([v, l]) => (
                <label key={v}><input type="radio" name={`${uid}-pos`} checked={align === v} onChange={() => setAlign(v)} /> {l}</label>
              ))}
            </fieldset>
            <label className="imgd-check"><input type="checkbox" checked={caption} onChange={(e) => setCaption(e.target.checked)} /> Ảnh có chú thích</label>
          </div>
        ) : (
          <div className="imgd-pane" role="tabpanel">
            <label className="label" htmlFor={`${uid}-file`}>Chọn ảnh từ máy tính</label>
            <input id={`${uid}-file`} className="input" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" onChange={(e) => { setFile(e.target.files?.[0] ?? null); setError(""); }} />
            <p className="imgd-hint">Chấp nhận JPG, PNG, WEBP, GIF, AVIF; tối đa 5 MB.</p>
            <button type="button" className="btn btn-primary" disabled={!file || uploading} onClick={() => void uploadFile()}>{uploading ? "Đang tải lên…" : "Gửi ảnh lên máy chủ"}</button>
          </div>
        )}
        {error && <p role="alert" className="imgd-error">{error}</p>}
      </ModalShell>
      {browse && <MediaBrowser onClose={() => setBrowse(false)} onPick={(url) => { setSrc(url); setError(""); setBrowse(false); }} />}
    </>
  );
}
