"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { looksLikeHtml as isHtml, sanitizeHtml } from "@/lib/html";
import { ImageDialog, type ImageAlign, type ImageValues } from "./ImageDialog";
import {
  AnchorDialog, CharDialog, ConfirmDialog, EmbedDialog, FindReplaceDialog, HelpDialog, LinkDialog, PreviewDialog, TableDialog, TemplatesDialog, type LinkValues,
} from "./RichDialogs";
import { FONT_OPTIONS, INLINE_STYLES } from "./richData";
import { toast } from "@/components/toast/toast-store";
import "./rich-editor.css";

/** Mô tả cũ là văn bản thuần (xuống dòng) → đổi sang HTML để mở trong trình soạn thảo. */
function toHtml(v: string): string {
  if (!v.trim()) return "";
  if (isHtml(v)) return sanitizeHtml(v);
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return v.replace(/\r/g, "").split(/\n{2,}/).map((p) => `<p>${esc(p).replace(/\n/g, "<br />")}</p>`).join("");
}

const SIZES = [["12px", "12"], ["14px", "14"], ["16px", "16"], ["18px", "18"], ["24px", "24"], ["32px", "32"]];
const BLOCKS: [string, string][] = [["p", "Bình thường"], ["h2", "Tiêu đề 2"], ["h3", "Tiêu đề 3"], ["h4", "Tiêu đề 4"], ["blockquote", "Trích dẫn"], ["pre", "Mã"]];
const BLOCK_SELECTOR = "h2,h3,h4,blockquote,pre,p,li,div";

function Btn({ label, onClick, children, active = false, wide = false }: { label: string; onClick: () => void; children: ReactNode; active?: boolean; wide?: boolean }) {
  return (
    <button type="button" className={`rte-btn ${wide ? "is-wide" : ""}`} title={label} aria-label={label} aria-pressed={active || undefined}
      onMouseDown={(e) => e.preventDefault()} onClick={onClick}>{children}</button>
  );
}
const Sep = () => <span className="rte-sep" aria-hidden="true" />;
const svg = (d: ReactNode) => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{d}</svg>;
const glyph = (t: string) => <span className="rte-glyph" aria-hidden="true">{t}</span>;

const escAttr = (v: string) => v.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const elOf = (n: Node | null | undefined): Element | null => (n ? (n.nodeType === 1 ? (n as Element) : n.parentElement) : null);
/** Bỏ phông/màu/cỡ chữ thừa (dùng cho "Dán từ Word"). */
const stripFormatting = (h: string) => h.replace(/\sstyle="[^"]*"/g, "").replace(/<\/?span>/g, "");

type Dlg = "find" | "replace" | "preview" | "templates" | "emoji" | "special" | "help" | "anchor" | "embed" | "newpage" | "table" | null;
interface CopiedFormat { bold: boolean; italic: boolean; underline: boolean; strike: boolean; color: string; bg: string; size: string }

/**
 * Trình soạn thảo nội dung (WYSIWYG) gọn nhẹ, không phụ thuộc thư viện ngoài.
 * Giá trị HTML (đã lọc an toàn) được ghi vào ô ẩn `name` để gửi cùng biểu mẫu; máy chủ lọc lại lần nữa khi lưu.
 */
export function RichEditor({ id, name, defaultValue = "", onDirty }: { id: string; name: string; defaultValue?: string; onDirty?: () => void }) {
  const [initial] = useState(() => toHtml(defaultValue));
  const [value, setValue] = useState(initial);
  const [source, setSource] = useState(false);
  const [full, setFull] = useState(false);
  const [msg, setMsgState] = useState("");
  /** Hiện thông báo ngay dưới vùng soạn và dưới dạng popup (mỗi lần gọi đều hiện, kể cả khi trùng nội dung trước đó). */
  const setMsg = useCallback((t: string, kind: "warning" | "info" = "warning") => { setMsgState(t); if (t) toast[kind](t); }, []);
  const [dlg, setDlg] = useState<Dlg>(null);
  const [spell, setSpell] = useState(false);
  const [blocks, setBlocks] = useState(false);
  const [curBlock, setCurBlock] = useState("p");
  const [fmtArmed, setFmtArmed] = useState(false);
  const [linkDlg, setLinkDlg] = useState<{ initial?: LinkValues; anchors: string[] } | null>(null);
  const [imgDlg, setImgDlg] = useState<{ initial?: ImageValues } | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const hidden = useRef<HTMLInputElement>(null);
  const saved = useRef<Range | null>(null);
  const imgTarget = useRef<HTMLElement | null>(null); // ảnh đang được sửa (null = chèn ảnh mới)
  const linkTarget = useRef<HTMLAnchorElement | null>(null); // liên kết đang được sửa (null = chèn mới)
  const copied = useRef<CopiedFormat | null>(null);

  const sync = useCallback(() => {
    setValue(area.current?.innerHTML ?? "");
    setMsg("");
    onDirty?.();
  }, [onDirty, setMsg]);

  // Nhớ vùng chọn trong editor để các ô chọn (kiểu, cỡ chữ, màu) vẫn áp dụng đúng đoạn đang chọn; theo dõi khối hiện tại cho ô "Bình thường".
  useEffect(() => {
    const h = () => {
      const s = window.getSelection();
      if (!s || !s.rangeCount || !area.current?.contains(s.anchorNode)) return;
      saved.current = s.getRangeAt(0).cloneRange();
      const b = elOf(s.anchorNode)?.closest(BLOCK_SELECTOR);
      const tag = b && b !== area.current ? b.tagName.toLowerCase() : "p";
      setCurBlock(BLOCKS.some(([v]) => v === tag) ? tag : "p");
    };
    document.addEventListener("selectionchange", h);
    return () => document.removeEventListener("selectionchange", h);
  }, []);
  useEffect(() => {
    if (!full) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector(".mdl-backdrop")) setFull(false); };
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [full]);

  const focusEditor = () => {
    const el = area.current;
    if (!el) return false;
    el.focus();
    const s = window.getSelection();
    if (saved.current && s) { s.removeAllRanges(); s.addRange(saved.current); }
    return true;
  };
  const exec = (cmd: string, arg?: string) => {
    if (!focusEditor()) return;
    document.execCommand("styleWithCSS", false, "true");
    document.execCommand(cmd, false, arg);
    sync();
  };
  const html = () => area.current?.innerHTML ?? value;
  /** HTML của vùng đang chọn (để bọc kiểu/liên kết quanh nó). */
  const selectedHtml = () => {
    const r = saved.current;
    if (!r || r.collapsed) return "";
    const d = document.createElement("div");
    d.appendChild(r.cloneContents());
    return d.innerHTML;
  };

  const setBlock = (tag: string) => exec("formatBlock", tag);
  const setSize = (px: string) => {
    if (!px || !focusEditor()) return;
    document.execCommand("styleWithCSS", false, "false");
    document.execCommand("fontSize", false, "7");
    area.current?.querySelectorAll('font[size="7"]').forEach((f) => {
      const span = document.createElement("span");
      span.style.fontSize = px;
      span.innerHTML = f.innerHTML;
      f.replaceWith(span);
    });
    sync();
  };
  const applyInlineStyle = (sid: string) => {
    const st = INLINE_STYLES.find((x) => x.id === sid);
    if (!st) return;
    const inner = selectedHtml();
    if (!inner) { setMsg("Hãy chọn đoạn chữ cần áp dụng kiểu."); return; }
    exec("insertHTML", st.open + inner + st.close);
  };

  // ---- Bộ nhớ tạm ----
  const clip = (cmd: "cut" | "copy") => {
    if (!focusEditor()) return;
    if (document.execCommand(cmd)) { if (cmd === "cut") sync(); }
    else setMsg("Trình duyệt không cho phép thao tác này. Hãy dùng Ctrl/⌘ + C hoặc Ctrl/⌘ + X.");
  };
  const pasteClip = async (mode: "html" | "text" | "word") => {
    try {
      let h = "", t = "";
      if (mode !== "text" && navigator.clipboard.read) {
        for (const it of await navigator.clipboard.read()) {
          if (it.types.includes("text/html")) h = await (await it.getType("text/html")).text();
          if (it.types.includes("text/plain")) t = await (await it.getType("text/plain")).text();
        }
      }
      if (!h && !t) t = await navigator.clipboard.readText();
      if (!focusEditor()) return;
      if (mode === "text" || !h) document.execCommand("insertText", false, t);
      else document.execCommand("insertHTML", false, mode === "word" ? stripFormatting(sanitizeHtml(h)) : sanitizeHtml(h));
      sync();
    } catch { setMsg("Trình duyệt chặn đọc bộ nhớ tạm. Hãy bấm Ctrl/⌘ + V để dán."); }
  };
  const onPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const h = e.clipboardData.getData("text/html");
    const text = e.clipboardData.getData("text/plain");
    if (h) document.execCommand("insertHTML", false, sanitizeHtml(h));
    else document.execCommand("insertText", false, text);
    sync();
  };

  // ---- Tệp / tài liệu ----
  const saveForm = () => {
    const f = hidden.current?.form;
    if (f?.requestSubmit) f.requestSubmit();
    else setMsg("Không tìm thấy biểu mẫu để lưu. Hãy dùng nút Lưu của trang.");
  };
  const clearAll = () => {
    setDlg(null);
    if (!focusEditor()) return;
    document.execCommand("selectAll");
    document.execCommand("delete"); // dùng lệnh của trình duyệt để vẫn hoàn tác được
    sync();
  };
  const printContent = () => {
    const f = document.createElement("iframe");
    f.setAttribute("aria-hidden", "true");
    f.style.cssText = "position:fixed;right:0;bottom:0;width:0;height:0;border:0";
    document.body.appendChild(f);
    const d = f.contentDocument;
    if (!d) { f.remove(); return; }
    d.open();
    d.write(`<!doctype html><meta charset="utf-8"><title>In nội dung</title><style>body{font:14px/1.7 system-ui,sans-serif;color:#111;margin:24px}img{max-width:100%;height:auto}table{border-collapse:collapse;width:100%}td,th{border:1px solid #999;padding:6px 8px}blockquote{border-left:4px solid #999;margin:12px 0;padding:4px 12px}</style><body>${sanitizeHtml(html())}`);
    d.close();
    setTimeout(() => { f.contentWindow?.focus(); f.contentWindow?.print(); setTimeout(() => f.remove(), 1500); }, 250);
  };
  const insertTemplate = (h: string, replace: boolean) => {
    setDlg(null);
    if (!focusEditor()) return;
    if (replace) document.execCommand("selectAll");
    document.execCommand("insertHTML", false, sanitizeHtml(h));
    sync();
  };

  // ---- Chèn nội dung ----
  const insertChar = (ch: string) => {
    setDlg(null);
    if (!focusEditor()) return;
    document.execCommand("insertText", false, ch);
    sync();
  };
  const insertTable = (rows: number, cols: number, header: boolean) => {
    setDlg(null);
    const cell = (tag: string) => `<${tag}><br /></${tag}>`;
    const row = (tag: string) => `<tr>${cell(tag).repeat(cols)}</tr>`;
    const body = (header ? row("th") : "") + row("td").repeat(Math.max(0, rows - (header ? 1 : 0)));
    exec("insertHTML", `<table><tbody>${body}</tbody></table><p><br /></p>`);
  };
  const insertEmbed = (src: string, w: number, h: number) => {
    setDlg(null);
    exec("insertHTML", sanitizeHtml(`<iframe src="${escAttr(src)}" width="${w}" height="${h}"></iframe>`) + "<p><br /></p>");
  };
  const insertAnchor = (aid: string) => { setDlg(null); exec("insertHTML", `<a id="${aid}"></a>`); };

  // ---- Liên kết ----
  const openLink = () => {
    const a = elOf(saved.current?.startContainer)?.closest("a[href]") as HTMLAnchorElement | null;
    const anchors = [...(area.current?.querySelectorAll('a[id^="neo-"]') ?? [])].map((x) => x.id);
    if (a && area.current?.contains(a)) {
      linkTarget.current = a;
      const href = a.getAttribute("href") ?? "";
      const type: LinkValues["type"] = href.startsWith("#neo-") ? "anchor" : href.startsWith("mailto:") ? "email" : href.startsWith("tel:") ? "tel" : "url";
      const v = type === "anchor" ? href.slice(1) : type === "url" ? href : href.replace(/^(mailto:|tel:)/, "");
      setLinkDlg({ anchors, initial: { type, value: v, title: a.getAttribute("title") ?? "" } });
    } else { linkTarget.current = null; setLinkDlg({ anchors }); }
  };
  const applyLink = (href: string, title: string) => {
    const t = linkTarget.current;
    linkTarget.current = null;
    setLinkDlg(null);
    if (t && area.current?.contains(t)) {
      t.setAttribute("href", href);
      if (title) t.setAttribute("title", title); else t.removeAttribute("title");
      sync();
      return;
    }
    const inner = selectedHtml() || escAttr(href.replace(/^(mailto:|tel:|#neo-)/, ""));
    exec("insertHTML", `<a href="${escAttr(href)}"${title ? ` title="${escAttr(title)}"` : ""}>${inner}</a>`);
  };

  // ---- Ảnh ----
  /** Mở hộp thoại ảnh để chèn ảnh mới (target = null) hoặc sửa ảnh đang chọn. */
  const openImage = (target: HTMLElement | null = null) => {
    imgTarget.current = target;
    if (!target) { setImgDlg({}); return; }
    const img = (target.tagName === "IMG" ? target : target.querySelector("img")) as HTMLImageElement | null;
    if (!img) { imgTarget.current = null; setImgDlg({}); return; }
    const fig = target.tagName === "FIGURE" ? target : null;
    const cls = `${fig?.className ?? ""} ${img.className}`;
    const align: ImageAlign = /-left\b/.test(cls) ? "left" : /-right\b/.test(cls) ? "right" : /-center\b/.test(cls) ? "center" : "none";
    const wAttr = parseInt(img.getAttribute("width") ?? "", 10), hAttr = parseInt(img.getAttribute("height") ?? "", 10);
    setImgDlg({ initial: { src: img.getAttribute("src") ?? "", alt: img.getAttribute("alt") ?? "", width: wAttr || img.naturalWidth || 0, height: hAttr || img.naturalHeight || 0, align, caption: !!fig?.querySelector("figcaption") } });
  };
  const applyImage = (v: ImageValues) => {
    const target = imgTarget.current;
    imgTarget.current = null;
    setImgDlg(null);
    const size = `${v.width ? ` width="${v.width}"` : ""}${v.height ? ` height="${v.height}"` : ""}`;
    const imgTag = (cls: string) => `<img src="${escAttr(v.src)}" alt="${escAttr(v.alt)}"${size}${cls ? ` class="${cls}"` : ""} />`;
    let h: string;
    if (v.caption) {
      const old = target?.tagName === "FIGURE" ? target.querySelector("figcaption")?.innerHTML : "";
      const cap = old || escAttr(v.alt) || "Chú thích ảnh";
      h = `<figure${v.align !== "none" ? ` class="rte-fig-${v.align}"` : ""}>${imgTag("")}<figcaption>${cap}</figcaption></figure>`;
    } else {
      h = imgTag(v.align !== "none" ? `rte-img-${v.align}` : "");
    }
    if (target && area.current?.contains(target)) { target.outerHTML = h; sync(); return; }
    exec("insertHTML", h);
  };

  // ---- Định dạng nâng cao ----
  const selectAll = () => { if (focusEditor()) document.execCommand("selectAll"); };
  const wrapDiv = () => {
    if (!focusEditor()) return;
    const root = area.current;
    const sel = window.getSelection();
    if (!root || !sel?.rangeCount) return;
    const r = sel.getRangeAt(0);
    const top = (n: Node) => { let x: Node | null = n; while (x && x.parentNode !== root) x = x.parentNode; return x; };
    const a = top(r.startContainer), b = top(r.endContainer);
    if (!a || !b) { setMsg("Đặt con trỏ trong nội dung trước."); return; }
    if (a === b && (a as Element).tagName === "DIV" && !(a as Element).className) { // đã là khối div: bỏ bọc
      while (a.firstChild) root.insertBefore(a.firstChild, a);
      a.parentNode?.removeChild(a);
      sync();
      return;
    }
    const div = document.createElement("div");
    root.insertBefore(div, a);
    let n: Node | null = a;
    while (n) { const next: Node | null = n === b ? null : n.nextSibling; div.appendChild(n); n = next; }
    sync();
  };
  const setDir = (dir: "ltr" | "rtl") => {
    if (!focusEditor()) return;
    const el = elOf(window.getSelection()?.anchorNode)?.closest("p,div,h2,h3,h4,li,blockquote,pre,td,th");
    if (el && el !== area.current && area.current?.contains(el)) { el.setAttribute("dir", dir); sync(); }
    else setMsg("Đặt con trỏ trong một đoạn văn trước.");
  };
  const copyFormat = () => {
    if (fmtArmed) { copied.current = null; setFmtArmed(false); return; }
    const el = elOf(saved.current?.startContainer);
    if (!el || !area.current?.contains(el)) { setMsg("Đặt con trỏ vào đoạn chữ có định dạng cần sao chép."); return; }
    const cs = getComputedStyle(el);
    copied.current = {
      bold: Number(cs.fontWeight) >= 600, italic: cs.fontStyle === "italic", underline: cs.textDecorationLine.includes("underline"), strike: cs.textDecorationLine.includes("line-through"),
      color: cs.color, bg: cs.backgroundColor, size: cs.fontSize,
    };
    setFmtArmed(true);
    setMsg("Đã sao chép định dạng. Hãy chọn đoạn chữ cần áp dụng.", "info");
  };
  const pasteFormat = () => {
    const f = copied.current;
    const inner = selectedHtml();
    if (!f || !inner) return;
    const clear = f.bg === "rgba(0, 0, 0, 0)" || f.bg === "transparent";
    const deco = f.underline ? "underline" : f.strike ? "line-through" : "none";
    const style = `font-weight:${f.bold ? 700 : 400};font-style:${f.italic ? "italic" : "normal"};text-decoration:${deco};color:${f.color};font-size:${f.size}${clear ? "" : `;background-color:${f.bg}`}`;
    copied.current = null;
    setFmtArmed(false);
    exec("insertHTML", `<span style="${style}">${inner}</span>`);
  };

  const toggleSource = () => {
    if (source) {
      // Từ mã HTML quay lại soạn thảo: lọc an toàn rồi nạp vào vùng soạn.
      const clean = sanitizeHtml(value);
      setValue(clean);
      setSource(false);
      requestAnimationFrame(() => { if (area.current) area.current.innerHTML = clean; });
    } else {
      setValue(area.current?.innerHTML ?? "");
      setSource(true);
    }
  };

  return (
    <div className={`rte ${full ? "is-full" : ""}`}>
      <input ref={hidden} type="hidden" name={name} value={value} />
      <div className="rte-toolbar" role="toolbar" aria-label="Công cụ soạn thảo">
        {/* Hàng 1: tài liệu, bộ nhớ tạm, hoàn tác, tìm kiếm */}
        <div className="rte-row">
          <div className="rte-group">
            <Btn label={source ? "Quay lại soạn thảo" : "Xem mã HTML"} onClick={toggleSource} active={source} wide>{svg(<path d="M16 18l6-6-6-6M8 6l-6 6 6 6" />)}<span>Mã HTML</span></Btn>
          </div>
          {!source && <>
            <div className="rte-group">
              <Btn label="Lưu (gửi biểu mẫu)" onClick={saveForm}>{svg(<><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><path d="M17 21v-8H7v8M7 3v5h8" /></>)}</Btn>
              <Btn label="Trang mới (xóa nội dung)" onClick={() => setDlg("newpage")}>{svg(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></>)}</Btn>
              <Btn label="Xem trước" onClick={() => setDlg("preview")}>{svg(<><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h4" /><path d="M14 2v6h6" /><circle cx="16.5" cy="16.5" r="3" /><path d="M21 21l-2.2-2.2" /></>)}</Btn>
              <Btn label="In" onClick={printContent}>{svg(<><path d="M6 9V2h12v7" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" /></>)}</Btn>
            </div>
            <div className="rte-group">
              <Btn label="Mẫu nội dung" onClick={() => setDlg("templates")}>{svg(<><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18M9 21V9" /></>)}</Btn>
            </div>
            <div className="rte-group">
              <Btn label="Cắt" onClick={() => clip("cut")}>{svg(<><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M20 4L8.1 15.9M14.5 14.5L20 20M8.1 8.1L12 12" /></>)}</Btn>
              <Btn label="Sao chép" onClick={() => clip("copy")}>{svg(<><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>)}</Btn>
              <Btn label="Dán" onClick={() => void pasteClip("html")}>{svg(<><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /></>)}</Btn>
              <Btn label="Dán dạng văn bản thuần" onClick={() => void pasteClip("text")}>{svg(<><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M9 11h6M12 11v7" /></>)}</Btn>
              <Btn label="Dán từ Word (bỏ phông, màu, cỡ chữ)" onClick={() => void pasteClip("word")}>{svg(<><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2M8 11l1.5 7 2.5-5 2.5 5L16 11" /></>)}</Btn>
            </div>
            <div className="rte-group">
              <Btn label="Hoàn tác" onClick={() => exec("undo")}>{svg(<><path d="M3 7v6h6" /><path d="M21 17a9 9 0 0 0-15-6.7L3 13" /></>)}</Btn>
              <Btn label="Làm lại" onClick={() => exec("redo")}>{svg(<><path d="M21 7v6h-6" /><path d="M3 17a9 9 0 0 1 15-6.7L21 13" /></>)}</Btn>
            </div>
            <div className="rte-group">
              <Btn label="Tìm kiếm" onClick={() => setDlg("find")}>{svg(<><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></>)}</Btn>
              <Btn label="Thay thế" onClick={() => setDlg("replace")}>{svg(<path d="M3 7h13l-3-3M21 17H8l3 3" />)}</Btn>
              <Btn label="Chọn tất cả" onClick={selectAll}>{svg(<><rect x="4" y="4" width="16" height="16" rx="2" strokeDasharray="3 2.4" /><path d="M9 12l2 2 4-4" /></>)}</Btn>
            </div>
            <div className="rte-group">
              <Btn label={spell ? "Tắt kiểm tra chính tả của trình duyệt" : "Bật kiểm tra chính tả của trình duyệt"} onClick={() => setSpell((v) => !v)} active={spell}>{svg(<><path d="M3 15l3.5-9L10 15M4.4 12h4.2" /><path d="M13 16l3 3 6-7" /></>)}</Btn>
            </div>
          </>}
        </div>

        {!source && <>
          {/* Hàng 2: định dạng chữ, danh sách, căn lề, liên kết */}
          <div className="rte-row">
            <div className="rte-group">
              <Btn label="In đậm" onClick={() => exec("bold")}><b>B</b></Btn>
              <Btn label="In nghiêng" onClick={() => exec("italic")}><i>I</i></Btn>
              <Btn label="Gạch chân" onClick={() => exec("underline")}><u>U</u></Btn>
              <Btn label="Gạch ngang" onClick={() => exec("strikeThrough")}><s>S</s></Btn>
              <Btn label="Chỉ số dưới" onClick={() => exec("subscript")}>x<sub>2</sub></Btn>
              <Btn label="Chỉ số trên" onClick={() => exec("superscript")}>x<sup>2</sup></Btn>
            </div>
            <div className="rte-group">
              <Btn label={fmtArmed ? "Hủy sao chép định dạng" : "Sao chép định dạng"} onClick={copyFormat} active={fmtArmed}>{svg(<><path d="M19 3l2 2-9 9-3-3z" /><path d="M9 14c-3 0-4 2-4 4 0 1-1 2-2 3 3 0 7 0 7-4" /></>)}</Btn>
              <Btn label="Xóa định dạng" onClick={() => exec("removeFormat")}>T<sub>x</sub></Btn>
            </div>
            <div className="rte-group">
              <Btn label="Danh sách số" onClick={() => exec("insertOrderedList")}>{svg(<path d="M10 6h11M10 12h11M10 18h11M4 6h1v4M4 10h2M6 18H4c0-1 2-2 2-3s-1-1.5-2-1" />)}</Btn>
              <Btn label="Danh sách chấm" onClick={() => exec("insertUnorderedList")}>{svg(<path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01" />)}</Btn>
            </div>
            <div className="rte-group">
              <Btn label="Giảm thụt lề" onClick={() => exec("outdent")}>{svg(<path d="M21 6H11M21 12h-6M21 18H11M7 8l-4 4 4 4" />)}</Btn>
              <Btn label="Tăng thụt lề" onClick={() => exec("indent")}>{svg(<path d="M21 6H11M21 12h-6M21 18H11M3 8l4 4-4 4" />)}</Btn>
            </div>
            <div className="rte-group">
              <Btn label="Trích dẫn" onClick={() => setBlock("blockquote")}>{svg(<path d="M3 21c3 0 7-1 7-8V5H4v6h4M14 21c3 0 7-1 7-8V5h-6v6h4" />)}</Btn>
              <Btn label="Tạo khối div (bấm lần nữa để bỏ)" onClick={wrapDiv}>{svg(<><rect x="3" y="5" width="18" height="14" rx="2" strokeDasharray="3 2.4" /><path d="M9 10l-2 2 2 2M15 10l2 2-2 2" /></>)}</Btn>
            </div>
            <div className="rte-group">
              <Btn label="Căn trái" onClick={() => exec("justifyLeft")}>{svg(<path d="M3 6h18M3 12h12M3 18h16" />)}</Btn>
              <Btn label="Căn giữa" onClick={() => exec("justifyCenter")}>{svg(<path d="M3 6h18M6 12h12M4 18h16" />)}</Btn>
              <Btn label="Căn phải" onClick={() => exec("justifyRight")}>{svg(<path d="M3 6h18M9 12h12M5 18h16" />)}</Btn>
              <Btn label="Căn đều" onClick={() => exec("justifyFull")}>{svg(<path d="M3 6h18M3 12h18M3 18h18" />)}</Btn>
            </div>
            <div className="rte-group">
              <Btn label="Hướng chữ: trái sang phải" onClick={() => setDir("ltr")}>{glyph("¶▸")}</Btn>
              <Btn label="Hướng chữ: phải sang trái" onClick={() => setDir("rtl")}>{glyph("◂¶")}</Btn>
            </div>
            <div className="rte-group">
              <Btn label="Chèn/sửa liên kết" onClick={openLink}>{svg(<><path d="M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1" /><path d="M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" /></>)}</Btn>
              <Btn label="Gỡ liên kết" onClick={() => exec("unlink")}>{svg(<path d="M18 6L6 18M9 4v3M4 9h3M15 20v-3M20 15h-3" />)}</Btn>
              <Btn label="Chèn neo" onClick={() => setDlg("anchor")}>{svg(<path d="M5 22V4M5 4h13l-2.5 4L18 12H5" />)}</Btn>
            </div>
          </div>

          {/* Hàng 3: chèn nội dung */}
          <div className="rte-row">
            <div className="rte-group">
              <Btn label="Chèn ảnh (bấm đúp vào ảnh để sửa)" onClick={() => openImage()}>{svg(<><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="1.5" /><path d="M21 15l-5-5L5 21" /></>)}</Btn>
              <Btn label="Chèn bảng" onClick={() => setDlg("table")}>{svg(<><rect x="3" y="4" width="18" height="16" rx="1" /><path d="M3 10h18M3 15h18M9 4v16M15 4v16" /></>)}</Btn>
              <Btn label="Đường kẻ ngang" onClick={() => exec("insertHorizontalRule")}>{svg(<path d="M3 12h18" />)}</Btn>
              <Btn label="Biểu tượng cảm xúc" onClick={() => setDlg("emoji")}>{svg(<><circle cx="12" cy="12" r="10" /><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" /></>)}</Btn>
              <Btn label="Chèn ký tự đặc biệt" onClick={() => setDlg("special")}>{glyph("Ω")}</Btn>
              <Btn label="Chèn ngắt trang (khi in)" onClick={() => exec("insertHTML", '<div class="rte-pagebreak"></div><p><br /></p>')}>{svg(<path d="M4 4v5h16V4M4 20v-5h16v5M3 12h2.5M9 12h2.5M15 12h2.5M21 12h.01" />)}</Btn>
              <Btn label="Nhúng video / bản đồ (YouTube, Vimeo, Google Maps)" onClick={() => setDlg("embed")}>{svg(<><circle cx="12" cy="12" r="10" /><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20" /></>)}</Btn>
            </div>
          </div>

          {/* Hàng 4: kiểu, định dạng, phông, cỡ chữ, màu, hiển thị */}
          <div className="rte-row">
            <div className="rte-group rte-selects">
              <select aria-label="Kiểu chữ nhanh" className="rte-select" value="" onChange={(e) => applyInlineStyle(e.target.value)}>
                <option value="" disabled>Kiểu</option>{INLINE_STYLES.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
              </select>
              <select aria-label="Định dạng đoạn" className="rte-select" value={curBlock} onChange={(e) => setBlock(e.target.value)}>
                {BLOCKS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
              <select aria-label="Phông chữ" className="rte-select" value="" onChange={(e) => exec("fontName", e.target.value)}>
                <option value="" disabled>Phông</option>{FONT_OPTIONS.map(([n, stack]) => <option key={n} value={stack} style={{ fontFamily: stack }}>{n}</option>)}
              </select>
              <select aria-label="Cỡ chữ" className="rte-select" value="" onChange={(e) => setSize(e.target.value)}>
                <option value="" disabled>Cỡ chữ</option>{SIZES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
            <div className="rte-group">
              <label className="rte-color" title="Màu chữ"><span style={{ borderBottom: "3px solid currentColor" }}>A</span><input type="color" defaultValue="#dc2626" aria-label="Màu chữ" onChange={(e) => exec("foreColor", e.target.value)} /></label>
              <label className="rte-color" title="Màu nền chữ"><span style={{ background: "#fde68a", padding: "0 3px", borderRadius: 3 }}>A</span><input type="color" defaultValue="#fde68a" aria-label="Màu nền chữ" onChange={(e) => exec("hiliteColor", e.target.value)} /></label>
            </div>
            <Sep />
            <div className="rte-group">
              <Btn label={blocks ? "Ẩn viền các khối" : "Hiện viền các khối"} onClick={() => setBlocks((v) => !v)} active={blocks}>{svg(<><rect x="3" y="3" width="18" height="18" rx="2" strokeDasharray="3 2.4" /><path d="M7 8h10M7 12h10M7 16h6" /></>)}</Btn>
              <Btn label={full ? "Thu nhỏ (Esc)" : "Toàn màn hình"} onClick={() => setFull((v) => !v)} active={full}>{svg(full ? <path d="M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6" /> : <path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6" />)}</Btn>
              <Btn label="Trợ giúp và phím tắt" onClick={() => setDlg("help")}>{glyph("?")}</Btn>
            </div>
          </div>
        </>}
        {source && (
          <div className="rte-row"><div className="rte-group">
            <Btn label={full ? "Thu nhỏ (Esc)" : "Toàn màn hình"} onClick={() => setFull((v) => !v)} active={full}>{svg(full ? <path d="M9 3v6H3M15 3v6h6M9 21v-6H3M15 21v-6h6" /> : <path d="M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6" />)}</Btn>
          </div></div>
        )}
      </div>

      {source ? (
        <textarea id={id} className="rte-source" value={value} spellCheck={false} aria-label="Mã HTML của nội dung" onChange={(e) => { setValue(e.target.value); onDirty?.(); }} />
      ) : (
        <div
          id={id} ref={area} className={`rte-area rte-content ${blocks ? "is-blocks" : ""}`} contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label="Nội dung"
          lang="vi" spellCheck={spell}
          onInput={sync} onBlur={sync} onPaste={onPaste}
          onMouseUp={() => { if (fmtArmed) requestAnimationFrame(pasteFormat); }}
          onDoubleClick={(e) => { const t = e.target as HTMLElement; if (t.tagName === "IMG") openImage((t.closest("figure") as HTMLElement | null) ?? t); }}
          dangerouslySetInnerHTML={{ __html: initial }}
        />
      )}
      {msg && <p role="status" className="px-3 pb-2 text-xs font-medium text-danger">{msg}</p>}

      {imgDlg && <ImageDialog initial={imgDlg.initial} onOk={applyImage} onCancel={() => setImgDlg(null)} />}
      {linkDlg && <LinkDialog initial={linkDlg.initial} anchors={linkDlg.anchors} onOk={applyLink} onCancel={() => { linkTarget.current = null; setLinkDlg(null); }} />}
      {(dlg === "find" || dlg === "replace") && <FindReplaceDialog initialTab={dlg} getArea={() => area.current} onChange={sync} onClose={() => setDlg(null)} />}
      {dlg === "preview" && <PreviewDialog html={value} onClose={() => setDlg(null)} />}
      {dlg === "templates" && <TemplatesDialog onPick={insertTemplate} onClose={() => setDlg(null)} />}
      {(dlg === "emoji" || dlg === "special") && <CharDialog kind={dlg} onPick={insertChar} onClose={() => setDlg(null)} />}
      {dlg === "help" && <HelpDialog onClose={() => setDlg(null)} />}
      {dlg === "anchor" && <AnchorDialog onOk={insertAnchor} onCancel={() => setDlg(null)} />}
      {dlg === "embed" && <EmbedDialog onOk={insertEmbed} onCancel={() => setDlg(null)} />}
      {dlg === "table" && <TableDialog onOk={insertTable} onCancel={() => setDlg(null)} />}
      {dlg === "newpage" && <ConfirmDialog title="Trang mới" message="Xóa toàn bộ nội dung đang soạn? Bạn vẫn có thể hoàn tác bằng Ctrl/⌘ + Z ngay sau đó." okLabel="Xóa nội dung" onOk={clearAll} onCancel={() => setDlg(null)} />}
    </div>
  );
}
