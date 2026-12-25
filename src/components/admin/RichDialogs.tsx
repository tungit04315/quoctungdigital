"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { normalizeEmbedUrl, sanitizeHtml } from "@/lib/html";
import { findRanges } from "./richFind";
import { EMOJIS, SHORTCUTS, SPECIAL_CHARS, TEMPLATES } from "./richData";
import { ModalShell } from "./ModalShell";

/** Các hộp thoại của trình soạn thảo: tìm/thay thế, xem trước, mẫu nội dung, bảng ký tự, liên kết, neo, video nhúng, trợ giúp, xác nhận. */

const Footer = ({ onCancel, onOk, okLabel = "Đồng ý", okDisabled = false, cancelLabel = "Bỏ qua" }: { onCancel: () => void; onOk?: () => void; okLabel?: string; okDisabled?: boolean; cancelLabel?: string }) => (
  <><span className="mdl-spacer" /><button type="button" className="btn btn-outline" onClick={onCancel}>{cancelLabel}</button>{onOk && <button type="button" className="btn btn-primary" disabled={okDisabled} onClick={onOk}>{okLabel}</button>}</>
);

// ---------------- Xác nhận ----------------
export function ConfirmDialog({ title, message, okLabel, onOk, onCancel }: { title: string; message: string; okLabel: string; onOk: () => void; onCancel: () => void }) {
  return (
    <ModalShell title={title} onClose={onCancel} width={420} footer={<Footer onCancel={onCancel} onOk={onOk} okLabel={okLabel} cancelLabel="Giữ lại" />}>
      <p className="rtd-text">{message}</p>
    </ModalShell>
  );
}

// ---------------- Xem trước ----------------
export function PreviewDialog({ html, onClose }: { html: string; onClose: () => void }) {
  const safe = useMemo(() => sanitizeHtml(html), [html]);
  return (
    <ModalShell title="Xem trước" onClose={onClose} width={860} footer={<Footer onCancel={onClose} cancelLabel="Đóng" />}>
      <p className="imgd-hint" style={{ marginTop: 0 }}>Nội dung hiển thị giống trang công khai (đã lọc an toàn).</p>
      {safe ? <div className="rte-content rtd-preview" dangerouslySetInnerHTML={{ __html: safe }} /> : <p className="mb-empty">Chưa có nội dung.</p>}
    </ModalShell>
  );
}

// ---------------- Mẫu nội dung ----------------
export function TemplatesDialog({ onPick, onClose }: { onPick: (html: string, replace: boolean) => void; onClose: () => void }) {
  const [replace, setReplace] = useState(false);
  return (
    <ModalShell title="Mẫu nội dung" onClose={onClose} width={560} footer={<Footer onCancel={onClose} cancelLabel="Đóng" />}>
      <p className="imgd-hint" style={{ marginTop: 0 }}>Chọn một mẫu để chèn vào vị trí con trỏ.</p>
      <ul className="rtd-templates">
        {TEMPLATES.map((t) => (
          <li key={t.id}><button type="button" onClick={() => onPick(t.html, replace)}><b>{t.name}</b><span>{t.desc}</span></button></li>
        ))}
      </ul>
      <label className="imgd-check"><input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} /> Thay thế toàn bộ nội dung hiện tại (vẫn hoàn tác được bằng Ctrl/⌘ + Z)</label>
    </ModalShell>
  );
}

// ---------------- Bảng ký tự / emoji ----------------
export function CharDialog({ kind, onPick, onClose }: { kind: "emoji" | "special"; onPick: (ch: string) => void; onClose: () => void }) {
  const list = kind === "emoji" ? EMOJIS : SPECIAL_CHARS;
  return (
    <ModalShell title={kind === "emoji" ? "Chèn biểu tượng cảm xúc" : "Chọn ký tự đặc biệt"} onClose={onClose} width={520} footer={<Footer onCancel={onClose} cancelLabel="Đóng" />}>
      <div className="rtd-chars" role="listbox" aria-label="Danh sách ký tự">
        {list.map((c) => <button key={c} type="button" role="option" aria-selected="false" title={c} onClick={() => onPick(c)}>{c}</button>)}
      </div>
    </ModalShell>
  );
}

// ---------------- Trợ giúp ----------------
export function HelpDialog({ onClose }: { onClose: () => void }) {
  return (
    <ModalShell title="Hướng dẫn nhanh" onClose={onClose} width={560} footer={<Footer onCancel={onClose} cancelLabel="Đóng" />}>
      <table className="rtd-keys"><tbody>{SHORTCUTS.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>
      <p className="imgd-hint">Định dạng khi dán từ Word hoặc trang web được tự lọc. Nút “Dán từ Word” bỏ cả phông chữ, màu và cỡ chữ. Biểu mẫu (ô nhập, nút bấm) không được hỗ trợ vì không thể gửi dữ liệu từ trang nội dung.</p>
    </ModalShell>
  );
}

// ---------------- Neo ----------------
export const slugAnchor = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);

export function AnchorDialog({ onOk, onCancel }: { onOk: (id: string) => void; onCancel: () => void }) {
  const uid = useId();
  const [name, setName] = useState("");
  const id = slugAnchor(name);
  return (
    <ModalShell title="Thuộc tính neo" onClose={onCancel} width={440} footer={<Footer onCancel={onCancel} onOk={() => onOk(`neo-${id}`)} okDisabled={!id} />}>
      <label className="label" htmlFor={uid}>Tên neo</label>
      <input id={uid} className="input" autoFocus maxLength={60} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && id) { e.preventDefault(); onOk(`neo-${id}`); } }} />
      <p className="imgd-hint">{id ? <>Liên kết tới neo này bằng <code>#neo-{id}</code> hoặc chọn trong hộp thoại Liên kết.</> : "Nhập tên ngắn, ví dụ: bao-hanh."}</p>
    </ModalShell>
  );
}

// ---------------- Liên kết ----------------
export interface LinkValues { type: "url" | "anchor" | "email" | "tel"; value: string; title: string }
export function LinkDialog({ initial, anchors, onOk, onCancel }: { initial?: LinkValues; anchors: string[]; onOk: (href: string, title: string) => void; onCancel: () => void }) {
  const uid = useId();
  const [type, setType] = useState<LinkValues["type"]>(initial?.type ?? "url");
  const [value, setValue] = useState(initial?.value ?? (initial ? "" : "https://"));
  const [title, setTitle] = useState(initial?.title ?? "");
  const [error, setError] = useState("");

  const submit = () => {
    const v = value.trim();
    let href = "";
    if (type === "url") {
      href = /^https?:\/\//i.test(v) ? v : /^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(v) ? `https://${v}` : "";
      if (href && /[\s"'<>]/.test(href)) href = "";
      if (!href) { setError("Địa chỉ web phải bắt đầu bằng https:// hoặc http://"); return; }
    } else if (type === "email") {
      if (!/^[^\s@"'<>]+@[^\s@"'<>]+\.[^\s@"'<>]+$/.test(v)) { setError("Địa chỉ email không hợp lệ."); return; }
      href = `mailto:${v}`;
    } else if (type === "tel") {
      const digits = v.replace(/[^\d+]/g, "");
      if (digits.replace(/\D/g, "").length < 8) { setError("Số điện thoại không hợp lệ."); return; }
      href = `tel:${digits}`;
    } else {
      if (!/^neo-[a-z0-9-]+$/.test(v)) { setError("Hãy chọn một neo trong danh sách (cần tạo neo trước)."); return; }
      href = `#${v}`;
    }
    onOk(href, title.trim().slice(0, 200));
  };

  return (
    <ModalShell title="Liên kết" onClose={onCancel} width={500} footer={<Footer onCancel={onCancel} onOk={submit} />}>
      <label className="label" htmlFor={`${uid}-t`}>Loại liên kết</label>
      <select id={`${uid}-t`} className="input" value={type} onChange={(e) => { setType(e.target.value as LinkValues["type"]); setValue(e.target.value === "url" ? "https://" : ""); setError(""); }}>
        <option value="url">Địa chỉ web (URL)</option><option value="anchor">Neo trong trang này</option><option value="email">Email</option><option value="tel">Số điện thoại</option>
      </select>
      <label className="label" htmlFor={`${uid}-v`} style={{ marginTop: ".75rem" }}>{type === "url" ? "Địa chỉ" : type === "anchor" ? "Chọn neo" : type === "email" ? "Email" : "Số điện thoại"}</label>
      {type === "anchor" ? (
        <select id={`${uid}-v`} className="input" value={value} onChange={(e) => { setValue(e.target.value); setError(""); }}>
          <option value="">— Chọn neo —</option>{anchors.map((a) => <option key={a} value={a}>{a.replace(/^neo-/, "")}</option>)}
        </select>
      ) : (
        <input id={`${uid}-v`} className="input" autoFocus value={value} onChange={(e) => { setValue(e.target.value); setError(""); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } }} />
      )}
      <label className="label" htmlFor={`${uid}-ti`} style={{ marginTop: ".75rem" }}>Tiêu đề (hiện khi rê chuột)</label>
      <input id={`${uid}-ti`} className="input" maxLength={200} value={title} onChange={(e) => setTitle(e.target.value)} />
      {type === "url" && <p className="imgd-hint">Liên kết ngoài tự mở tab mới và gắn nofollow.</p>}
      {error && <p role="alert" className="imgd-error">{error}</p>}
    </ModalShell>
  );
}

// ---------------- Nhúng video / bản đồ ----------------
export function EmbedDialog({ onOk, onCancel }: { onOk: (src: string, w: number, h: number) => void; onCancel: () => void }) {
  const uid = useId();
  const [url, setUrl] = useState("");
  const [w, setW] = useState("560");
  const [h, setH] = useState("315");
  const [error, setError] = useState("");
  const submit = () => {
    const src = normalizeEmbedUrl(url);
    if (!src) { setError("Chỉ hỗ trợ liên kết YouTube, Vimeo hoặc Google Maps (dạng nhúng: Chia sẻ → Nhúng bản đồ → lấy địa chỉ trong src)."); return; }
    onOk(src, Math.min(1200, Math.max(120, parseInt(w, 10) || 560)), Math.min(1000, Math.max(80, parseInt(h, 10) || 315)));
  };
  return (
    <ModalShell title="Nhúng video / bản đồ" onClose={onCancel} width={500} footer={<Footer onCancel={onCancel} onOk={submit} />}>
      <label className="label" htmlFor={`${uid}-u`}>Địa chỉ</label>
      <input id={`${uid}-u`} className="input" autoFocus placeholder="https://www.youtube.com/watch?v=…" value={url} onChange={(e) => { setUrl(e.target.value); setError(""); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); submit(); } }} />
      <div className="imgd-size" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div><label className="label" htmlFor={`${uid}-w`}>Chiều rộng</label><input id={`${uid}-w`} className="input" inputMode="numeric" value={w} onChange={(e) => setW(e.target.value.replace(/\D/g, ""))} /></div>
        <div><label className="label" htmlFor={`${uid}-h`}>Chiều cao</label><input id={`${uid}-h`} className="input" inputMode="numeric" value={h} onChange={(e) => setH(e.target.value.replace(/\D/g, ""))} /></div>
      </div>
      <p className="imgd-hint">Khung được tự co theo màn hình điện thoại. Chỉ cho phép YouTube, Vimeo và Google Maps vì lý do an toàn.</p>
      {error && <p role="alert" className="imgd-error">{error}</p>}
    </ModalShell>
  );
}

// ---------------- Tìm và thay thế ----------------
type Hl = { set(k: string, v: unknown): void; delete(k: string): void };
const hlApi = () => {
  const reg = (globalThis as unknown as { CSS?: { highlights?: Hl } }).CSS?.highlights;
  const Ctor = (globalThis as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
  return reg && Ctor ? { reg, Ctor } : null;
};
export function FindReplaceDialog({ initialTab = "find", getArea, onChange, onClose }: { initialTab?: "find" | "replace"; getArea: () => HTMLElement | null; onChange: () => void; onClose: () => void }) {
  const uid = useId();
  const [tab, setTab] = useState<"find" | "replace">(initialTab);
  const [q, setQ] = useState("");
  const [rep, setRep] = useState("");
  const [matchCase, setMatchCase] = useState(false);
  const [whole, setWhole] = useState(false);
  const [status, setStatus] = useState("");
  const cur = useRef(-1);

  const clearHl = () => { const h = hlApi(); h?.reg.delete("rte-find"); h?.reg.delete("rte-find-cur"); };
  useEffect(() => clearHl, []);

  const run = (dir: 1 | -1 = 1, fresh = false) => {
    const root = getArea();
    if (!root) return [] as Range[];
    const ranges = findRanges(root, q, matchCase, whole);
    clearHl();
    if (!q) { setStatus(""); return ranges; }
    if (!ranges.length) { setStatus("Không tìm thấy."); cur.current = -1; return ranges; }
    cur.current = fresh ? (dir === 1 ? 0 : ranges.length - 1) : (cur.current + dir + ranges.length) % ranges.length;
    const r = ranges[cur.current];
    const h = hlApi();
    if (h) { h.reg.set("rte-find", new h.Ctor(...ranges)); h.reg.set("rte-find-cur", new h.Ctor(r)); }
    const el = r.startContainer.parentElement;
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
    setStatus(`Kết quả ${cur.current + 1}/${ranges.length}`);
    return ranges;
  };

  const replaceCurrent = () => {
    const root = getArea();
    if (!root || !q) return;
    const ranges = findRanges(root, q, matchCase, whole);
    if (!ranges.length) { setStatus("Không tìm thấy."); return; }
    const i = cur.current >= 0 && cur.current < ranges.length ? cur.current : 0;
    const r = ranges[i];
    r.deleteContents(); r.insertNode(document.createTextNode(rep));
    root.normalize();
    onChange();
    cur.current = i - 1; // lần tìm tiếp theo sẽ rơi vào kết quả kế tiếp
    run(1);
  };

  const replaceAll = () => {
    const root = getArea();
    if (!root || !q) return;
    const ranges = findRanges(root, q, matchCase, whole);
    if (!ranges.length) { setStatus("Không tìm thấy."); return; }
    for (let i = ranges.length - 1; i >= 0; i--) { ranges[i].deleteContents(); ranges[i].insertNode(document.createTextNode(rep)); }
    root.normalize();
    clearHl(); onChange(); cur.current = -1;
    setStatus(`Đã thay ${ranges.length} chỗ.`);
  };

  const onKey = (e: React.KeyboardEvent) => { if (e.key === "Enter") { e.preventDefault(); run(e.shiftKey ? -1 : 1, cur.current < 0); } };

  return (
    <ModalShell title="Tìm và thay thế" onClose={onClose} width={480} light
      footer={<><span className="mb-count" role="status">{status}</span><span className="mdl-spacer" /><button type="button" className="btn btn-outline" onClick={onClose}>Đóng</button></>}>
      <div className="imgd-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === "find"} className={tab === "find" ? "is-on" : ""} onClick={() => setTab("find")}>Tìm</button>
        <button type="button" role="tab" aria-selected={tab === "replace"} className={tab === "replace" ? "is-on" : ""} onClick={() => setTab("replace")}>Thay thế</button>
      </div>
      <label className="label" htmlFor={`${uid}-q`}>Tìm</label>
      <input id={`${uid}-q`} className="input" autoFocus value={q} onChange={(e) => { setQ(e.target.value); cur.current = -1; setStatus(""); clearHl(); }} onKeyDown={onKey} />
      {tab === "replace" && <>
        <label className="label" htmlFor={`${uid}-r`} style={{ marginTop: ".75rem" }}>Thay bằng</label>
        <input id={`${uid}-r`} className="input" value={rep} onChange={(e) => setRep(e.target.value)} onKeyDown={onKey} />
      </>}
      <div className="rtd-opts">
        <label className="imgd-check"><input type="checkbox" checked={matchCase} onChange={(e) => { setMatchCase(e.target.checked); cur.current = -1; }} /> Phân biệt hoa/thường</label>
        <label className="imgd-check"><input type="checkbox" checked={whole} onChange={(e) => { setWhole(e.target.checked); cur.current = -1; }} /> Khớp cả từ</label>
      </div>
      <div className="rtd-actions">
        <button type="button" className="btn btn-outline" disabled={!q} onClick={() => run(-1, cur.current < 0)}>Tìm trước</button>
        <button type="button" className="btn btn-primary" disabled={!q} onClick={() => run(1, cur.current < 0)}>Tìm tiếp</button>
        {tab === "replace" && <>
          <button type="button" className="btn btn-outline" disabled={!q} onClick={replaceCurrent}>Thay thế</button>
          <button type="button" className="btn btn-outline" disabled={!q} onClick={replaceAll}>Thay thế tất cả</button>
        </>}
      </div>
    </ModalShell>
  );
}

// ---------------- Bảng ----------------
export function TableDialog({ onOk, onCancel }: { onOk: (rows: number, cols: number, header: boolean) => void; onCancel: () => void }) {
  const uid = useId();
  const [rows, setRows] = useState("3");
  const [cols, setCols] = useState("3");
  const [header, setHeader] = useState(true);
  const r = Math.min(30, Math.max(1, parseInt(rows, 10) || 0)), c = Math.min(10, Math.max(1, parseInt(cols, 10) || 0));
  const valid = parseInt(rows, 10) >= 1 && parseInt(cols, 10) >= 1;
  return (
    <ModalShell title="Thuộc tính của bảng" onClose={onCancel} width={420} footer={<Footer onCancel={onCancel} onOk={() => onOk(r, c, header)} okDisabled={!valid} />}>
      <div className="imgd-size" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <div><label className="label" htmlFor={`${uid}-r`}>Số hàng (1–30)</label><input id={`${uid}-r`} className="input" autoFocus inputMode="numeric" value={rows} onChange={(e) => setRows(e.target.value.replace(/\D/g, "").slice(0, 2))} /></div>
        <div><label className="label" htmlFor={`${uid}-c`}>Số cột (1–10)</label><input id={`${uid}-c`} className="input" inputMode="numeric" value={cols} onChange={(e) => setCols(e.target.value.replace(/\D/g, "").slice(0, 2))} /></div>
      </div>
      <label className="imgd-check"><input type="checkbox" checked={header} onChange={(e) => setHeader(e.target.checked)} /> Hàng đầu là tiêu đề</label>
    </ModalShell>
  );
}
