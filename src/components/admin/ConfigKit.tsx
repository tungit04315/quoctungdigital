/* eslint-disable @next/next/no-img-element -- ảnh tải lên cục bộ (/uploads), kích thước do quản trị chọn */
"use client";

import { useRef, useState, type DragEvent, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useKeepForm } from "@/components/useKeepForm";
import { FormAlert, Spinner } from "@/components/Field";
import { useUnsavedGuard } from "./useUnsavedGuard";
import { Icon } from "./Icon";

export interface CfgState { ok?: boolean; error?: string; message?: string; fieldErrors?: Record<string, string> }
const initial: CfgState = {};

/**
 * Khung biểu mẫu cấu hình: thanh Lưu / Làm lại / Thoát ở trên và dưới (như hệ thống cũ).
 * - Lưu: chỉ báo thành công khi server trả về thành công.
 * - Làm lại: khôi phục về dữ liệu đã lưu (tải lại các ô từ giá trị ban đầu), có hỏi nếu đang có thay đổi chưa lưu.
 * - Thoát: về bảng điều khiển, có hỏi nếu đang có thay đổi chưa lưu.
 */
export function ConfigForm({ action, children, encType }: {
  action: (prev: CfgState, fd: FormData) => Promise<CfgState>;
  children: (ctx: { fe: Record<string, string>; pending: boolean }) => ReactNode;
  encType?: string;
}) {
  const [state, run, pending] = useKeepForm(action, initial);
  const guard = useUnsavedGuard(state);
  const router = useRouter();
  const [gen, setGen] = useState(0);
  const fe = state.fieldErrors ?? {};
  const confirmLoss = (msg: string) => !guard.dirty || window.confirm(msg);

  const bar = (pos: string) => (
    <div className={`card flex flex-wrap items-center gap-2 p-3 ${pos}`}>
      <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? <><Spinner /> Đang lưu…</> : <><Icon name="check" size={17} /> Lưu</>}</button>
      <button type="button" className="btn btn-outline" disabled={pending} onClick={() => { if (confirmLoss("Khôi phục lại dữ liệu đã lưu? Các thay đổi chưa lưu sẽ mất.")) { setGen((g) => g + 1); guard.reset(); } }}><Icon name="refresh" size={17} /> Làm lại</button>
      <button type="button" className="btn btn-outline" disabled={pending} onClick={() => { if (confirmLoss("Thoát mà không lưu? Các thay đổi chưa lưu sẽ mất.")) router.push("/admin"); }}><Icon name="logout" size={17} /> Thoát</button>
      {guard.dirty && !pending && <span className="text-xs text-muted">Có thay đổi chưa lưu</span>}
    </div>
  );
  return (
    <form onSubmit={run} onChange={guard.markDirty} encType={encType} className="space-y-5" noValidate>
      {bar("sticky top-[72px] z-20")}
      <FormAlert state={state} />
      <div key={gen} className="space-y-5">{children({ fe, pending })}</div>
      {bar("")}
    </form>
  );
}

export function Panel({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={`card ${className}`}>
      <h2 className="border-b border-line px-5 py-3 font-bold">{title}</h2>
      <div className="space-y-4 p-5">{children}</div>
    </section>
  );
}

export function Toggle({ name, label, defaultChecked }: { name: string; label: string; defaultChecked?: boolean }) {
  return (
    <label className="inline-flex min-h-10 cursor-pointer items-center gap-2.5 text-sm font-medium">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="peer sr-only" />
      <span className="relative h-6 w-11 shrink-0 rounded-full bg-[var(--line)] transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition-transform peer-checked:bg-brand peer-checked:after:translate-x-5 peer-focus-visible:ring-2 peer-focus-visible:ring-brand peer-focus-visible:ring-offset-2" aria-hidden="true" />
      {label}
    </label>
  );
}

export function Err({ id, msg }: { id: string; msg?: string }) {
  return msg ? <p id={`${id}-error`} className="field-error" role="alert">{msg}</p> : null;
}

export function TextField({ id, label, defaultValue, error, hint, type = "text", placeholder, maxLength = 300 }: {
  id: string; label: string; defaultValue?: string; error?: string; hint?: string; type?: string; placeholder?: string; maxLength?: number;
}) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <input id={id} name={id} type={type} className="input" defaultValue={defaultValue} placeholder={placeholder} maxLength={maxLength} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} />
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      <Err id={id} msg={error} />
    </div>
  );
}

export function TextArea({ id, label, defaultValue, error, hint, rows = 5, mono, maxLength = 20000, placeholder }: {
  id: string; label: string; defaultValue?: string; error?: string; hint?: ReactNode; rows?: number; mono?: boolean; maxLength?: number; placeholder?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      <textarea id={id} name={id} rows={rows} maxLength={maxLength} placeholder={placeholder} defaultValue={defaultValue} spellCheck={false}
        className={`input !h-auto py-2 ${mono ? "font-mono text-[13px] leading-5" : ""}`} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} />
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      <Err id={id} msg={error} />
    </div>
  );
}

export function ColorField({ name, label, defaultValue }: { name: string; label: string; defaultValue: string }) {
  const [v, setV] = useState(defaultValue);
  const valid = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.test(v.trim());
  const hex = valid ? (v.startsWith("#") ? v : `#${v}`) : "#000000";
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      <div className="flex items-center gap-2">
        <input type="color" aria-label={`Chọn ${label}`} value={hex.length === 4 ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}` : hex} onChange={(e) => setV(e.target.value)} className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-line bg-transparent p-1" />
        <input id={name} name={name} value={v} onChange={(e) => setV(e.target.value)} maxLength={7} className="input font-mono" aria-invalid={!valid} />
      </div>
      {!valid && <p className="field-error" role="alert">Mã màu dạng #2563eb.</p>}
    </div>
  );
}

export function SpacingFields({ prefix, title, init }: { prefix: string; title: string; init: { on: boolean; left: number; right: number; bottom: number } }) {
  return (
    <fieldset className="space-y-3 rounded-xl border border-line p-4">
      <legend className="px-1"><Toggle name={`${prefix}_on`} label={title} defaultChecked={init.on} /></legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {([["left", "Khoảng cách trái (px)"], ["right", "Khoảng cách phải (px)"], ["bottom", "Khoảng cách dưới (px)"]] as const).map(([k, l]) => (
          <div key={k}>
            <label htmlFor={`${prefix}_${k}`} className="label">{l}</label>
            <input id={`${prefix}_${k}`} name={`${prefix}_${k}`} type="number" min={0} max={2000} step={1} inputMode="numeric" className="input" defaultValue={init[k]} />
          </div>
        ))}
      </div>
      <p className="text-xs text-muted">Nếu nhập khoảng cách trái lớn hơn 0 thì nút bám cạnh trái, ngược lại bám cạnh phải.</p>
    </fieldset>
  );
}

const IMG_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/avif"];
/** Vùng kéo-thả / chọn ảnh có xem trước. Kiểm tra định dạng & dung lượng ở client; server kiểm tra lại bằng chữ ký tệp. */
export function ImageDrop({ name, current, hint, maxKB = 5120, error, rounded = false, removable = true }: { name: string; current?: string; hint: string; maxKB?: number; error?: string; rounded?: boolean; removable?: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string>("");
  const [remove, setRemove] = useState(false);
  const [local, setLocal] = useState("");
  const [over, setOver] = useState(false);
  const shown = remove ? "" : preview || current || "";

  const take = (f: File | undefined) => {
    if (!f) return;
    if (!IMG_TYPES.includes(f.type)) { setLocal("Chỉ chấp nhận ảnh JPG, PNG, WEBP, GIF hoặc AVIF."); if (input.current) input.current.value = ""; return; }
    if (f.size > maxKB * 1024) { setLocal(`Ảnh vượt quá ${maxKB >= 1024 ? Math.round(maxKB / 1024) + "MB" : maxKB + "KB"}.`); if (input.current) input.current.value = ""; return; }
    setLocal(""); setRemove(false);
    setPreview((p) => { if (p) URL.revokeObjectURL(p); return URL.createObjectURL(f); });
  };
  const onDrop = (e: DragEvent) => {
    e.preventDefault(); setOver(false);
    const f = e.dataTransfer.files?.[0]; if (!f || !input.current) return;
    const dt = new DataTransfer(); dt.items.add(f); input.current.files = dt.files;
    // Phát sự kiện change: React gọi take() và biểu mẫu biết có thay đổi chưa lưu.
    input.current.dispatchEvent(new Event("change", { bubbles: true }));
  };
  return (
    <div className="space-y-3">
      <div className="flex min-h-[120px] items-center justify-center rounded-xl border border-line bg-[var(--surface)] p-3">
        {shown ? <img src={shown} alt="Ảnh đang chọn" className={`max-h-56 max-w-full object-contain ${rounded ? "rounded-full" : "rounded-lg"}`} /> : <span className="text-sm text-muted">Chưa có ảnh</span>}
      </div>
      <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={onDrop}
        className={`rounded-xl border-2 border-dashed p-5 text-center transition-colors ${over ? "border-brand bg-[color-mix(in_srgb,var(--brand)_8%,transparent)]" : "border-line"}`}>
        <p className="text-sm">Kéo và thả hình vào đây</p>
        <p className="my-1 text-xs text-muted">hoặc</p>
        <button type="button" className="btn btn-primary !min-h-9" onClick={() => input.current?.click()}>{shown ? "Chỉnh sửa ảnh" : "Chọn hình"}</button>
        <input ref={input} type="file" name={name} accept={IMG_TYPES.join(",")} className="sr-only" tabIndex={-1} onChange={(e) => { if (e.target.files?.[0]) take(e.target.files[0]); }} />
      </div>
      <p className="text-xs font-semibold text-muted">{hint}</p>
      {removable && (current || preview) && !remove && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name={`${name}_remove`} checked={remove} onChange={(e) => { setRemove(e.target.checked); if (e.target.checked) { setPreview(""); if (input.current) input.current.value = ""; } }} /> Gỡ ảnh này khi lưu</label>}
      {remove && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name={`${name}_remove`} checked onChange={() => setRemove(false)} /> Sẽ gỡ ảnh khi lưu (bỏ chọn để giữ lại)</label>}
      {(local || error) && <p className="field-error" role="alert">{local || error}</p>}
    </div>
  );
}

/** Khung xem trước minh họa trang web (không phải ảnh giả: chỉ là khung nền để thấy vị trí nút). */
export function MockPage({ children }: { children?: ReactNode }) {
  return (
    <div className="relative h-32 w-full overflow-hidden rounded-lg border border-line bg-[var(--surface)]" aria-hidden="true">
      <div className="absolute left-2 top-2 h-2 w-8 rounded bg-[var(--line)]" />
      {[0, 1, 2, 3, 4].map((i) => <div key={i} className="absolute left-2 h-1.5 rounded bg-[var(--line)]" style={{ top: 20 + i * 10, width: `${55 - i * 4}%` }} />)}
      <div className="absolute right-2 top-5 h-8 w-[28%] rounded bg-[var(--line)]" />
      {children}
    </div>
  );
}
