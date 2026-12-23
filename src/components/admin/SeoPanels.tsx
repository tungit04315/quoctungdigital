"use client";

import { useId, useRef, useState } from "react";
import { Err } from "./ConfigKit";
import { ROBOTS_FLAGS, SEO_LIMITS, suggestSeo, validateSchemaJson, type SeoMeta } from "@/lib/seo-shared";

const Count = ({ value, max }: { value: string; max: number }) => (
  <b className={value.length >= max ? "text-danger" : undefined}>{value.length}/{max} ký tự</b>
);

/**
 * Khối "Nội dung SEO": SEO Title / Keywords / Description / Keyword chính + tab "Nâng cao" (Robots Meta).
 * Cả hai tab luôn nằm trong DOM (chỉ ẩn bằng `hidden`) nên mọi giá trị đều được gửi cùng biểu mẫu.
 * Nút "Tạo seo" đọc tiêu đề / mô tả / nội dung đang nhập trong biểu mẫu (nếu có) để gợi ý.
 */
export function SeoPanel({ seo, source, onDirty }: {
  seo: SeoMeta;
  /** Giá trị dự phòng cho "Tạo seo" khi biểu mẫu không có ô tiêu đề/mô tả (SEO của danh mục, sản phẩm, trang hệ thống). */
  source?: { title: string; description?: string };
  onDirty?: () => void;
}) {
  const uid = useId();
  const root = useRef<HTMLDivElement>(null);
  const [tab, setTab] = useState<"seo" | "adv">("seo");
  const [title, setTitle] = useState(seo.seo_title);
  const [keywords, setKeywords] = useState(seo.seo_keywords);
  const [desc, setDesc] = useState(seo.seo_description);
  const [main, setMain] = useState(seo.main_keyword);
  const [note, setNote] = useState("");

  const suggest = () => {
    const form = root.current?.closest("form");
    const fd = form ? new FormData(form) : null;
    const val = (k: string) => (fd ? String(fd.get(k) ?? "") : "");
    const s = suggestSeo({ title: val("title") || source?.title || "", description: val("description") || source?.description, contentHtml: val("content") });
    if (!s.seo_title) { setNote("Chưa có tiêu đề để tạo nội dung SEO."); return; }
    if ((title || keywords || desc || main) && !window.confirm("Ghi đè nội dung SEO đang nhập bằng nội dung gợi ý?")) return;
    setTitle(s.seo_title); setKeywords(s.seo_keywords); setDesc(s.seo_description); setMain(s.main_keyword);
    setNote("Đã tạo gợi ý. Hãy chỉnh lại cho phù hợp rồi bấm Lưu."); onDirty?.();
  };

  const tabBtn = (id: "seo" | "adv", label: string) => (
    <button type="button" role="tab" id={`${uid}-tab-${id}`} aria-selected={tab === id} aria-controls={`${uid}-panel-${id}`}
      onClick={() => setTab(id)}
      className={`-mb-px border-b-2 px-4 py-2 text-sm font-semibold ${tab === id ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink"}`}>{label}</button>
  );

  return (
    <section className="card" ref={root} id="seo">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
        <h2 className="font-bold">Nội dung SEO</h2>
        <button type="button" className="btn btn-danger !min-h-9" onClick={suggest}>Tạo seo</button>
      </div>
      <div className="space-y-4 p-5">
        {note && <p role="status" className="text-xs font-medium text-muted">{note}</p>}
        <div role="tablist" aria-label="Nội dung SEO" className="flex border-b border-line">
          {tabBtn("seo", "SEO (Tiếng Việt)")}{tabBtn("adv", "Nâng cao")}
        </div>

        <div role="tabpanel" id={`${uid}-panel-seo`} aria-labelledby={`${uid}-tab-seo`} hidden={tab !== "seo"} className="space-y-4">
          <div>
            <label htmlFor={`${uid}-t`} className="label">SEO Title: <Count value={title} max={SEO_LIMITS.title} /></label>
            <input id={`${uid}-t`} name="seo_title" className="input" value={title} maxLength={SEO_LIMITS.title} onChange={(e) => setTitle(e.target.value)} placeholder="Tiêu đề hiển thị trên Google" />
          </div>
          <div>
            <label htmlFor={`${uid}-k`} className="label">SEO Keywords: <Count value={keywords} max={SEO_LIMITS.keywords} /></label>
            <input id={`${uid}-k`} name="seo_keywords" className="input" value={keywords} maxLength={SEO_LIMITS.keywords} onChange={(e) => setKeywords(e.target.value)} placeholder="Từ khóa, cách nhau bằng dấu phẩy" />
          </div>
          <div>
            <label htmlFor={`${uid}-d`} className="label">SEO Description: <Count value={desc} max={SEO_LIMITS.description} /></label>
            <textarea id={`${uid}-d`} name="seo_description" rows={4} className="input !h-auto py-2" value={desc} maxLength={SEO_LIMITS.description} onChange={(e) => setDesc(e.target.value)} placeholder="SEO Description" />
          </div>
          <div>
            <label htmlFor={`${uid}-m`} className="label">Keyword chính</label>
            <div className="flex items-stretch">
              <input id={`${uid}-m`} name="main_keyword" className="input !rounded-r-none" value={main} maxLength={SEO_LIMITS.mainKeyword} onChange={(e) => setMain(e.target.value)} placeholder="Chèn từ khóa bạn muốn xếp hạng" />
              <span className="flex items-center rounded-r-lg border border-l-0 border-line bg-surface px-3 text-xs font-semibold text-muted">{main.length}/{SEO_LIMITS.mainKeyword}</span>
            </div>
            <p className="mt-1 text-xs text-muted">Chèn từ khóa bạn muốn xếp hạng.</p>
          </div>
        </div>

        <div role="tabpanel" id={`${uid}-panel-adv`} aria-labelledby={`${uid}-tab-adv`} hidden={tab !== "adv"} className="grid gap-6 sm:grid-cols-[10rem_1fr]">
          <p className="text-sm font-bold">Robots Meta:</p>
          <div className="space-y-5">
            <fieldset>
              <legend className="mb-1 text-sm font-bold">Index meta</legend>
              <label className="flex min-h-9 items-center gap-2 text-sm"><input type="radio" name="robots_index" value="0" defaultChecked={!seo.robots_index} className="h-4 w-4 accent-[#ff5a1f]" /> No Index</label>
              <label className="flex min-h-9 items-center gap-2 text-sm"><input type="radio" name="robots_index" value="1" defaultChecked={seo.robots_index} className="h-4 w-4 accent-[#ff5a1f]" /> Index</label>
            </fieldset>
            <fieldset>
              <legend className="mb-1 text-sm font-bold">Meta order</legend>
              {ROBOTS_FLAGS.map(([v, l]) => (
                <label key={v} className="flex min-h-9 items-center gap-2 text-sm"><input type="checkbox" name="robots_flag" value={v} defaultChecked={seo.robots_flags.includes(v)} className="h-4 w-4 accent-[#ff5a1f]" /> {l}</label>
              ))}
            </fieldset>
            <p className="text-xs text-muted">No Index cũng loại trang khỏi sitemap.xml. Trang chưa cấu hình dùng giá trị mặc định của hệ thống.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Khối "Schema JSON" (JSON-LD): ô soạn có đánh số dòng, kiểm tra JSON ngay khi gõ.
 * Để trống = hệ thống tự tạo schema khi hiển thị trang. Nút "Lưu và tạo tự động schema" lưu biểu mẫu
 * rồi ghi schema tự động (theo dữ liệu vừa lưu) vào ô này.
 */
export function SchemaPanel({ initial, generated, error, onDirty }: {
  initial: string;
  generated?: { text: string; v: number };
  error?: string;
  onDirty?: () => void;
}) {
  const [value, setValue] = useState(initial);
  const [seen, setSeen] = useState(generated);
  // Nhận schema vừa tạo tự động từ server (điều chỉnh state trong lúc render, không dùng effect).
  if (generated !== seen) { setSeen(generated); if (generated) setValue(generated.text); }
  const gutter = useRef<HTMLPreElement>(null);
  const check = validateSchemaJson(value);
  const lines = Math.max(value.split("\n").length, 12);

  return (
    <section className="card" id="schema">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
        <h2 className="font-bold">
          Schema JSON{" "}
          <a href="https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data" target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-brand hover:underline">Tài liệu tham khảo</a>
        </h2>
        <button type="submit" name="schema_auto" value="1" className="btn btn-primary !min-h-9">Lưu và tạo tự động schema</button>
      </div>
      <div className="space-y-3 p-5">
        <div className="flex overflow-hidden rounded-lg border border-line bg-surface">
          <pre ref={gutter} aria-hidden="true" className="select-none overflow-hidden border-r border-line px-2 py-2 text-right font-mono text-[13px] leading-5 text-muted" style={{ height: "18rem" }}>
            {Array.from({ length: lines }, (_, i) => i + 1).join("\n")}
          </pre>
          <textarea
            name="schema_json" aria-label="Schema JSON" spellCheck={false} wrap="off" rows={12} value={value}
            onChange={(e) => { setValue(e.target.value); onDirty?.(); }}
            onScroll={(e) => { if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop; }}
            className="min-w-0 flex-1 resize-none bg-transparent px-3 py-2 font-mono text-[13px] leading-5 outline-none"
            style={{ height: "18rem", overflow: "auto" }}
            aria-invalid={!check.ok || !!error}
          />
        </div>
        {!check.ok ? <p className="field-error" role="alert">{check.error}</p>
          : check.empty ? <p className="text-xs text-muted">Để trống: hệ thống tự tạo schema phù hợp với loại trang khi hiển thị.</p>
          : <p className="text-xs font-medium text-ok">JSON hợp lệ. Schema này sẽ được in nguyên văn trên trang.</p>}
        <Err id="schema_json" msg={error} />
      </div>
    </section>
  );
}
