"use client";

import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { saveSocialSettings } from "@/app/admin/social-actions";
import type { SocialCfg } from "@/lib/settings";
import { SOCIAL_TYPES } from "@/lib/settings-shared";
import { FX_EFFECTS, SOCIAL_DESC, SOCIAL_TEMPLATES, fxCss, isFxEffect, isFxTemplate, parseFaClass, socialLabel, type FxEffect, type FxItem, type SocialTemplate } from "@/lib/social-shared";
import { ColorField, ConfigForm, Err, ImageDrop, Panel, SpacingFields, TextField, Toggle } from "./ConfigKit";
import { Icon } from "./Icon";
import { SocialFloat } from "@/components/shop/SocialFloat";
import { SocialGlyph } from "@/components/shop/SocialIcons";

/** Biểu mẫu cấu hình nút mạng xã hội: 7 mẫu, hiệu ứng thu hút, nội dung hộp thoại và xem trước trực tiếp. */
export function SocialSettings({ s }: { s: SocialCfg }) {
  return (
    <ConfigForm action={saveSocialSettings} encType="multipart/form-data">
      {({ fe }) => <Fields s={s} fe={fe} />}
    </ConfigForm>
  );
}

interface Row { id: number; type: string; url: string; label: string; fa: string; image: string; fk: number }
interface SnapItem { type: string; label: string; image?: string; fa?: string }
interface Snap {
  template: SocialTemplate; effect: FxEffect; defaultOpen: boolean; showBadge: boolean; bg: string; textColor: string; left: number;
  itemMode: SocialCfg["itemMode"]; itemBg: string; itemText: string;
  title: string; subtitle: string; message: string; ctaLabel: string; avatar: string; items: SnapItem[];
}

const SAMPLE: SnapItem[] = [{ type: "zalo", label: "" }, { type: "messenger", label: "" }, { type: "facebook", label: "" }, { type: "phone", label: "" }];
const HEX = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i;
const hex = (v: string, fb: string) => (HEX.test(v.trim()) ? (v.trim().startsWith("#") ? v.trim() : `#${v.trim()}`) : fb);

function fromCfg(s: SocialCfg): Snap {
  return {
    template: s.template, effect: s.effect, defaultOpen: s.defaultOpen, showBadge: s.showBadge, bg: s.bg, textColor: s.textColor, left: s.desktop.left,
    itemMode: s.itemMode, itemBg: s.itemBg, itemText: s.itemText,
    title: s.title, subtitle: s.subtitle, message: s.message, ctaLabel: s.ctaLabel, avatar: s.avatar,
    items: s.items.map((i) => ({ type: i.type, label: i.label ?? "", image: i.image, fa: i.fa })),
  };
}

function Fields({ s, fe }: { s: SocialCfg; fe: Record<string, string> }) {
  const [tpl, setTpl] = useState<SocialTemplate>(s.template);
  const [itemMode, setItemMode] = useState<SocialCfg["itemMode"]>(s.itemMode);
  const [rows, setRows] = useState<Row[]>(() => s.items.map((i, n) => ({ id: n, type: i.type, url: i.url, label: i.label ?? "", fa: i.fa ?? "", image: i.image ?? "", fk: 0 })).concat(s.items.length ? [] : [{ id: 0, type: "zalo", url: "", label: "", fa: "", image: "", fk: 0 }]));
  const [next, setNext] = useState(100);
  const [snap, setSnap] = useState<Snap>(() => fromCfg(s));
  const blob = useRef<{ file: File | null; url: string }>({ file: null, url: "" });
  const iconBlobs = useRef(new Map<File, string>()); // xem trước ảnh biểu tượng vừa chọn (chưa lưu)
  useEffect(() => { const b = blob.current; const m = iconBlobs.current; return () => { if (b.url) URL.revokeObjectURL(b.url); m.forEach((u) => URL.revokeObjectURL(u)); }; }, []);

  // Đọc lại giá trị biểu mẫu để cập nhật xem trước. Hoãn một nhịp để các ô điều khiển (chọn màu...) kịp cập nhật.
  const refreshForm = (form: HTMLFormElement | null) => {
    if (!form) return;
    setTimeout(() => {
      const fd = new FormData(form);
      const str = (k: string) => String(fd.get(k) ?? "");
      const types = fd.getAll("item_type").map(String); const urls = fd.getAll("item_url").map(String); const labels = fd.getAll("item_label").map(String);
      const fas = fd.getAll("item_fa").map(String); const imgFiles = fd.getAll("item_image"); const imgCurs = fd.getAll("item_image_cur").map(String);
      const iconSrc = (i: number) => {
        const f = imgFiles[i];
        if (f instanceof File && f.size > 0) { let u = iconBlobs.current.get(f); if (!u) { u = URL.createObjectURL(f); iconBlobs.current.set(f, u); } return u; }
        return imgCurs[i] || undefined;
      };
      const f = fd.get("avatar");
      let avatar = s.avatar;
      if (f instanceof File && f.size > 0) {
        if (blob.current.file !== f) { if (blob.current.url) URL.revokeObjectURL(blob.current.url); blob.current = { file: f, url: URL.createObjectURL(f) }; }
        avatar = blob.current.url;
      } else if (fd.get("avatar_remove") === "on") avatar = "";
      const t = Number(str("template")); const eff = str("effect");
      setSnap({
        template: (t >= 1 && t <= 7 ? t : 1) as SocialTemplate, effect: isFxEffect(eff) ? eff : "pulse", defaultOpen: fd.get("defaultOpen") === "on", showBadge: fd.get("showBadge") === "on",
        bg: hex(str("bg"), "#0068ff"), textColor: hex(str("textColor"), "#ffffff"), left: Number(str("desktop_left")) || 0,
        itemMode: (["brand", "main", "custom"].includes(str("itemMode")) ? str("itemMode") : "brand") as Snap["itemMode"], itemBg: hex(str("itemBg"), "#0068ff"), itemText: hex(str("itemText"), "#ffffff"),
        title: str("title"), subtitle: str("subtitle"), message: str("message"), ctaLabel: str("ctaLabel"), avatar,
        items: types.map((ty, i): SnapItem & { url: string } => ({ type: ty, label: labels[i] ?? "", url: urls[i] ?? "", image: iconSrc(i), fa: parseFaClass(fas[i] ?? "") || undefined })).filter((x) => x.url.trim()).map(({ type, label, image, fa }) => ({ type, label, image, fa })),
      });
    }, 0);
  };
  const refresh = (e: SyntheticEvent<HTMLElement>) => refreshForm((e.target as HTMLElement).closest("form"));

  const fx = isFxTemplate(tpl);
  return (
    <div onChange={refresh} className="grid gap-5 xl:grid-cols-[1.5fr_1fr] xl:items-start">
      <div className="space-y-5">
        <Panel title="Kiểu hiển thị">
          <div role="radiogroup" aria-label="Chọn mẫu" className="grid gap-3 sm:grid-cols-2">
            {SOCIAL_TEMPLATES.map((t) => (
              <label key={t.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${tpl === t.id ? "border-brand bg-brand/5" : "border-line hover:bg-surface"}`}>
                <input type="radio" name="template" value={t.id} checked={tpl === t.id} onChange={() => setTpl(t.id)} className="mt-1 h-4 w-4 accent-[#ff5a1f]" />
                <span><span className="block text-sm font-semibold">{t.name}</span><span className="block text-xs text-muted">{t.hint}</span></span>
              </label>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <ColorField name="bg" label={fx ? "Màu nút chính" : "Background"} defaultValue={s.bg} />
            <ColorField name="textColor" label={fx ? "Màu biểu tượng nút chính" : "Màu chữ"} defaultValue={s.textColor} />
          </div>
          <div hidden={!fx} className="space-y-3 rounded-xl border border-line p-4">
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Màu các nút con (từng kênh)</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {([["brand", "Theo thương hiệu", "Zalo xanh, Facebook xanh, Gọi điện xanh lá…"], ["main", "Cùng màu nút chính", "Đổi màu nút chính là các nút con đổi theo"], ["custom", "Màu riêng", "Tự chọn màu nền và màu biểu tượng"]] as const).map(([k, l, h]) => (
                  <label key={k} className={`flex cursor-pointer items-start gap-2 rounded-lg border p-3 text-sm ${itemMode === k ? "border-brand bg-brand/5" : "border-line hover:bg-surface"}`}>
                    <input type="radio" name="itemMode" value={k} checked={itemMode === k} onChange={() => setItemMode(k)} className="mt-0.5 h-4 w-4 accent-[#ff5a1f]" />
                    <span><span className="block font-semibold">{l}</span><span className="block text-xs text-muted">{h}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div hidden={itemMode !== "custom"} className="grid gap-4 sm:grid-cols-2">
              <ColorField name="itemBg" label="Màu nền nút con" defaultValue={s.itemBg} />
              <ColorField name="itemText" label="Màu biểu tượng nút con" defaultValue={s.itemText} />
            </div>
            <p className="text-xs text-muted">Glass Dock và Minimal Stack có nút con nền trắng: “màu nền” khi đó là màu của biểu tượng. Nút chính của Glass Dock luôn là kính mờ nên màu nút chính chỉ áp cho hiệu ứng.</p>
          </div>
        </Panel>

        <div hidden={!fx}>
          <Panel title="Hiệu ứng thu hút & trạng thái">
            <fieldset>
              <legend className="mb-2 text-sm font-semibold">Hiệu ứng nút chính</legend>
              <div className="flex flex-wrap gap-2">
                {FX_EFFECTS.map(([k, l]) => (
                  <label key={k} className="flex cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm has-[:checked]:border-brand has-[:checked]:bg-brand/5">
                    <input type="radio" name="effect" value={k} defaultChecked={s.effect === k} className="h-4 w-4 accent-[#ff5a1f]" /> {l}
                  </label>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted">Hiệu ứng tự dừng khi khách mở nút. Người dùng bật chế độ giảm chuyển động trên thiết bị sẽ không thấy hiệu ứng.</p>
            </fieldset>
            <div className="grid gap-3 sm:grid-cols-2">
              <Toggle name="defaultOpen" label="Mở sẵn khi vào trang" defaultChecked={s.defaultOpen} />
              <div hidden={tpl !== 4}><Toggle name="showBadge" label="Hiện chấm thông báo “1”" defaultChecked={s.showBadge} /></div>
            </div>
          </Panel>
        </div>

        <div hidden={tpl !== 4 && tpl !== 7}>
          <Panel title="Nội dung hộp thoại">
            <TextField id="title" label="Lời chào" defaultValue={s.title} maxLength={60} error={fe.title} />
            <div hidden={tpl !== 4}><TextField id="subtitle" label="Dòng trạng thái" defaultValue={s.subtitle} maxLength={80} error={fe.subtitle} hint="Ví dụ: Đang online • Phản hồi nhanh. Chỉ hiển thị ở Smart Card." /></div>
            <TextField id="message" label="Nội dung nhắn" defaultValue={s.message} maxLength={200} error={fe.message} />
            <div hidden={tpl !== 7} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField id="ctaLabel" label="Chữ trên nút hành động" defaultValue={s.ctaLabel} maxLength={40} error={fe.ctaLabel} />
                <TextField id="ctaUrl" label="Liên kết nút hành động" defaultValue={s.ctaUrl} maxLength={400} error={fe.ctaUrl} placeholder="https://zalo.me/..." hint="Để trống: dùng liên kết của kênh đầu tiên trong danh sách." />
              </div>
              <div>
                <p className="label">Ảnh nhân viên tư vấn</p>
                <ImageDrop name="avatar" current={s.avatar} error={fe.avatar} rounded hint="Ảnh vuông, tối thiểu 200 × 200 px (jpg, png, webp; tối đa 2MB). Không có ảnh: hiện biểu tượng chat." />
              </div>
            </div>
          </Panel>
        </div>

        <Panel title="Vị trí hiển thị">
          <SpacingFields prefix="desktop" title="Desktop" init={s.desktop} />
          <SpacingFields prefix="mobile" title="Mobile" init={s.mobile} />
        </Panel>

        <Panel title="Danh sách liên kết">
          <div className="space-y-3">
            {rows.map((r, n) => (
              <div key={r.id} className="space-y-2 rounded-xl border border-line p-3">
                <div className="grid gap-2 sm:grid-cols-[150px_1fr_auto]">
                  <select name="item_type" className="input" aria-label={`Loại liên kết ${n + 1}`} value={r.type} onChange={(e) => setRows((x) => x.map((y) => (y.id === r.id ? { ...y, type: e.target.value } : y)))}>
                    {Object.entries(SOCIAL_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                  </select>
                  <div>
                    <input name="item_url" className="input" aria-label={`Liên kết ${n + 1}`} maxLength={400} value={r.url}
                      placeholder={r.type === "email" ? "ten@congty.vn" : r.type === "phone" ? "0901 234 567" : "https://..."}
                      onChange={(e) => setRows((x) => x.map((y) => (y.id === r.id ? { ...y, url: e.target.value } : y)))} />
                    <Err id={`item_${n}`} msg={fe[`item_${n}`]} />
                  </div>
                  <button type="button" className="btn btn-outline !px-3" aria-label={`Xóa liên kết ${n + 1}`} onClick={() => setRows((x) => x.filter((y) => y.id !== r.id))}><Icon name="trash" size={17} /></button>
                </div>
                <div className="grid items-start gap-2 sm:grid-cols-[auto_1fr_1.3fr]">
                  <IconPick key={r.fk} n={n} type={r.type} image={r.image} fa={r.fa} error={fe[`item_img_${n}`]}
                    onRemove={(form) => { setRows((x) => x.map((y) => (y.id === r.id ? { ...y, image: "", fk: y.fk + 1 } : y))); refreshForm(form); }} />
                  <input name="item_label" className="input" aria-label={`Nhãn hiển thị ${n + 1}`} placeholder={`Nhãn: ${socialLabel(r.type)}`} maxLength={30} value={r.label}
                    onChange={(e) => setRows((x) => x.map((y) => (y.id === r.id ? { ...y, label: e.target.value } : y)))} />
                  <div>
                    <input name="item_fa" className="input" aria-label={`Mã Font Awesome ${n + 1}`} placeholder="Font Awesome: fa-brands fa-facebook" maxLength={120} value={r.fa}
                      onChange={(e) => setRows((x) => x.map((y) => (y.id === r.id ? { ...y, fa: e.target.value } : y)))} />
                    <Err id={`item_fa_${n}`} msg={fe[`item_fa_${n}`]} />
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Err id="items" msg={fe.items} />
          <p className="text-xs text-muted">Thứ tự trong danh sách là thứ tự hiển thị. “Nhãn” (tùy chọn) thay tên kênh trên nút. Email nhập địa chỉ email, “Gọi điện” nhập số điện thoại. Biểu tượng nút: <b>ảnh tải lên</b> (tự phủ kín ô tròn, tối đa 1MB) được ưu tiên hơn <b>mã Font Awesome</b> (dán lớp như <code>fa-brands fa-facebook</code> hoặc cả thẻ <code>&lt;i class=&quot;…&quot;&gt;&lt;/i&gt;</code> lấy từ <a className="underline" href="https://fontawesome.com/icons" target="_blank" rel="noopener noreferrer">fontawesome.com/icons</a>, bản miễn phí); để trống cả hai sẽ dùng biểu tượng mặc định của kênh.</p>
          <button type="button" className="btn btn-outline" disabled={rows.length >= 8} onClick={() => { setRows((x) => [...x, { id: next, type: "facebook", url: "", label: "", fa: "", image: "", fk: 0 }]); setNext((n) => n + 1); }}><Icon name="plus" size={17} /> Thêm liên kết</button>
        </Panel>
      </div>

      <div className="space-y-5 xl:sticky xl:top-[140px]">
        <Panel title="Hiển thị tiện ích"><Toggle name="enabled" label="Hiển thị trên website" defaultChecked={s.enabled} /></Panel>
        <Panel title="Xem trước">
          <Preview snap={{ ...snap, template: tpl }} />
          <p className="text-xs text-muted">Xem trước cập nhật ngay khi bạn chỉnh. Bấm vào nút chính để thử mở/đóng. Vị trí thực tế theo mục “Vị trí hiển thị”.</p>
        </Panel>
      </div>
    </div>
  );
}

function Preview({ snap }: { snap: Snap }) {
  const shown = snap.items.length ? snap.items : SAMPLE;
  const items: FxItem[] = shown.map((i) => ({ type: i.type, href: "#", label: socialLabel(i.type, i.label), desc: SOCIAL_DESC[i.type] ?? "", external: false, image: i.image, fa: i.fa }));
  const d = { on: true, left: snap.left, right: 16, bottom: 16 };
  return (
    <div className="relative h-[540px] overflow-hidden rounded-xl bg-slate-800" onClick={(e) => { if ((e.target as HTMLElement).closest("a")) e.preventDefault(); }}>
      <div className="space-y-3 p-5" aria-hidden="true">
        <div className="h-3 w-24 rounded bg-white/20" /><div className="h-6 w-4/5 rounded bg-white/30" /><div className="h-6 w-3/5 rounded bg-white/20" />
        <div className="h-3 w-full rounded bg-white/10" /><div className="h-3 w-5/6 rounded bg-white/10" /><div className="h-9 w-32 rounded-lg bg-white/25" />
      </div>
      {!snap.items.length && <p className="absolute left-3 top-[45%] z-10 rounded bg-black/40 px-2 py-1 text-[11px] text-white">Ví dụ (chưa có liên kết)</p>}
      {isFxTemplate(snap.template) ? (
        <>
          <style dangerouslySetInnerHTML={{ __html: fxCss({ d, m: d, accent: snap.bg, text: snap.textColor, preview: true }) }} />
          <SocialFloat
            key={`${snap.template}-${snap.defaultOpen}`} preview tpl={snap.template} effect={snap.effect} defaultOpen={snap.defaultOpen} showBadge={snap.showBadge}
            title={snap.title} subtitle={snap.subtitle} message={snap.message} ctaLabel={snap.ctaLabel} ctaHref="#" avatar={snap.avatar} items={items}
            itemBg={snap.itemMode === "main" ? snap.bg : snap.itemMode === "custom" ? snap.itemBg : undefined}
            itemText={snap.itemMode === "main" ? snap.textColor : snap.itemMode === "custom" ? snap.itemText : undefined}
          />
        </>
      ) : (
        <div className={`absolute bottom-4 flex flex-col gap-2 ${snap.left > 0 ? "left-4 items-start" : "right-4 items-end"}`}>
          {shown.map((i, n) => snap.template === 1
            ? <span key={n} className="relative flex h-[46px] w-[46px] items-center justify-center rounded-full text-[11px] font-bold shadow-lg" style={{ background: snap.bg, color: snap.textColor }}><SocialGlyph type={i.type} image={i.image} fa={i.fa} size={20} /></span>
            : <span key={n} className="flex h-10 min-w-[120px] items-center justify-center rounded-[10px] px-3.5 text-sm font-bold shadow-lg" style={{ background: snap.bg, color: snap.textColor }}>{socialLabel(i.type, i.label)}</span>)}
        </div>
      )}
    </div>
  );
}

/** Ô chọn ảnh biểu tượng cho một dòng: ô tròn xem trước (ảnh hiện có / ảnh mới chọn / biểu tượng Font Awesome / biểu tượng mặc định). */
function IconPick({ n, type, image, fa, error, onRemove }: { n: number; type: string; image: string; fa: string; error?: string; onRemove: (form: HTMLFormElement | null) => void }) {
  const [picked, setPicked] = useState<string>("");
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => () => { if (picked) URL.revokeObjectURL(picked); }, [picked]);
  const src = picked || image;
  const faOk = parseFaClass(fa) || undefined;
  return (
    <div>
      <div className="flex items-center gap-2">
        <span className="relative flex h-11 w-11 flex-none items-center justify-center overflow-hidden rounded-full border border-line bg-surface text-muted">
          <SocialGlyph type={type} image={src || undefined} fa={faOk} size={18} />
        </span>
        <input ref={ref} type="file" name="item_image" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" className="sr-only" aria-label={`Ảnh biểu tượng ${n + 1}`}
          onChange={(e) => { const f = e.target.files?.[0]; setPicked(f ? URL.createObjectURL(f) : ""); }} />
        <input type="hidden" name="item_image_cur" value={image} />
        <button type="button" className="btn btn-outline !px-3 !py-2 text-xs" onClick={() => ref.current?.click()}>{src ? "Đổi ảnh" : "Tải ảnh"}</button>
        {src && (
          <button type="button" className="btn btn-outline !px-2 !py-2" aria-label={`Gỡ ảnh biểu tượng ${n + 1}`}
            onClick={(e) => onRemove(e.currentTarget.closest("form"))}><Icon name="trash" size={15} /></button>
        )}
      </div>
      <Err id={`item_img_${n}`} msg={error} />
    </div>
  );
}
