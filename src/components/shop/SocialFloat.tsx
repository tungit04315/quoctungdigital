"use client";

/* eslint-disable @next/next/no-img-element -- ảnh đại diện tải lên cục bộ (/uploads) hoặc ảnh xem trước (blob:) */
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { ControlIcon, SocialGlyph } from "./SocialIcons";
import { SOCIAL_BRAND, orbitOffsets, type FxEffect, type FxItem } from "@/lib/social-shared";

export interface SocialFloatProps {
  tpl: 3 | 4 | 5 | 6 | 7;
  effect: FxEffect;
  defaultOpen: boolean;
  showBadge: boolean;
  title: string; subtitle: string; message: string; ctaLabel: string; ctaHref: string; avatar: string;
  items: FxItem[];
  /** Màu nút con: bỏ trống = màu thương hiệu từng kênh. `itemBg` là nền (mẫu 3, 4, 7) hoặc màu biểu tượng (mẫu 5, 6); `itemText` là màu biểu tượng trên nền. */
  itemBg?: string; itemText?: string;
  /** Trong khung xem trước của trang quản trị: không tự đóng khi bấm ra ngoài. */
  preview?: boolean;
}

const ext = (i: FxItem) => (i.external ? { target: "_blank", rel: "noopener noreferrer" } : {});
const brand = (t: string) => SOCIAL_BRAND[t] ?? "#64748b";
const HEX = /^#[0-9a-f]{3,8}$/i;

/**
 * Nút liên hệ mở rộng (mẫu 3-7). CSS do server sinh bằng `fxCss` và đặt trong thẻ <style> cạnh component này.
 * Bàn phím: Enter/Space mở-đóng, Escape đóng và trả tiêu điểm về nút chính.
 */
export function SocialFloat(p: SocialFloatProps) {
  const [open, setOpen] = useState(p.defaultOpen);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => { if (!p.preview && !root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open, p.preview]);

  const toggle = () => setOpen((o) => !o);
  const customBg = p.itemBg && HEX.test(p.itemBg) ? p.itemBg : undefined;
  const customText = p.itemText && HEX.test(p.itemText) ? p.itemText : undefined;
  /** Nút con nền đặc: nền = màu tùy chọn hoặc màu thương hiệu; chữ/biểu tượng = màu tùy chọn (mặc định trắng). */
  const fill = (t: string): CSSProperties => ({ background: customBg ?? brand(t), ...(customText ? { color: customText } : {}) });
  /** Nút con nền trắng: biểu tượng tô màu tùy chọn hoặc màu thương hiệu. */
  const ink = (t: string) => customBg ?? brand(t);
  const fx = open || p.effect === "none" ? "" : ` fx-${p.effect}`;
  const label = open ? "Đóng liên hệ nhanh" : "Mở liên hệ nhanh";
  const closeBtn = <button type="button" className="tmf-x" onClick={toggle} aria-label="Đóng"><ControlIcon name="close" size={14} /></button>;
  const trig = (cls: string, icon: React.ReactNode) => (
    <button type="button" ref={trigger} onClick={toggle} className={`tmf-tg ${cls}${fx}`} aria-expanded={open} aria-controls={panelId} aria-label={label}>{icon}</button>
  );

  let body: React.ReactNode = null;
  if (p.tpl === 3) {
    const n = p.items.length; const offs = orbitOffsets(n);
    body = (
      <div className="tmf-orbit" id={panelId}>
        {p.items.map((it, i) => {
          const o = offs[n - 1 - i]; // mục đầu tiên nằm trên cùng
          return (
            <a key={i} href={it.href} {...ext(it)} className="tmf-oi" tabIndex={open ? 0 : -1} aria-label={it.label}
              style={{ "--tx": `${o.x}px`, "--ty": `${o.y}px`, "--i": n - 1 - i } as CSSProperties}>
              <span className="tmf-ol">{it.label}</span>
              <span className="tmf-ob" style={fill(it.type)}><SocialGlyph type={it.type} image={it.image} fa={it.fa} size={it.type === "zalo" ? 28 : 21} /></span>
            </a>
          );
        })}
        {trig("", open ? <ControlIcon name="close" size={24} /> : <ControlIcon name="chat" size={24} />)}
      </div>
    );
  } else if (p.tpl === 4) {
    body = (
      <>
        <div className="tmf-panel tmf-card" id={panelId} role="dialog" aria-label={p.title}>
          <div className="tmf-hd">
            <div><div className="tmf-ttl">{p.title}</div>{p.subtitle && <div className="tmf-sub"><span className="tmf-dot" />{p.subtitle}</div>}</div>
            {closeBtn}
          </div>
          {p.message && <p className="tmf-msg">{p.message}</p>}
          {p.items.map((it, i) => (
            <a key={i} href={it.href} {...ext(it)} className="tmf-opt" tabIndex={open ? 0 : -1}>
              <span className="tmf-oic" style={fill(it.type)}><SocialGlyph type={it.type} image={it.image} fa={it.fa} size={it.type === "zalo" ? 26 : 19} /></span>
              <span><span className="tmf-ot" style={{ display: "block" }}>{it.label}</span><span className="tmf-od">{it.desc}</span></span>
            </a>
          ))}
        </div>
        <div style={{ position: "relative" }}>
          {trig("", <ControlIcon name="message" size={24} />)}
          {p.showBadge && !open && <span className="tmf-bdg" aria-hidden="true">1</span>}
        </div>
      </>
    );
  } else if (p.tpl === 5) {
    body = (
      <>
        <div className="tmf-panel tmf-dock" id={panelId}>
          {p.items.map((it, i) => (
            <a key={i} href={it.href} {...ext(it)} className="tmf-di" style={{ color: ink(it.type) }} tabIndex={open ? 0 : -1} aria-label={it.label}>
              <SocialGlyph type={it.type} image={it.image} fa={it.fa} size={it.type === "zalo" ? 30 : 23} />
              <span className="tmf-tip">{it.label}</span>
            </a>
          ))}
        </div>
        {trig("", open ? <ControlIcon name="close" size={24} /> : <ControlIcon name="bars" size={24} />)}
      </>
    );
  } else if (p.tpl === 6) {
    body = (
      <>
        <div className="tmf-panel tmf-stack" id={panelId}>
          {p.items.map((it, i) => (
            <a key={i} href={it.href} {...ext(it)} className="tmf-pill" tabIndex={open ? 0 : -1}>
              <span style={{ color: ink(it.type), display: "flex" }}><SocialGlyph type={it.type} image={it.image} fa={it.fa} size={it.type === "zalo" ? 26 : 18} box={24} /></span>
              <span>{it.label}</span>
            </a>
          ))}
        </div>
        {trig("", open ? <ControlIcon name="close" size={24} /> : <ControlIcon name="dots" size={24} />)}
      </>
    );
  } else {
    body = (
      <>
        <div className="tmf-panel tmf-hc" id={panelId} role="dialog" aria-label={p.title}>
          <div className="tmf-hd" style={{ marginBottom: 8 }}><span className="tmf-ttl" style={{ fontSize: 14 }}>{p.title}</span>{closeBtn}</div>
          {p.message && <p className="tmf-msg">{p.message}</p>}
          {p.ctaHref && p.ctaLabel && <a href={p.ctaHref} className="tmf-cta" tabIndex={open ? 0 : -1} target="_blank" rel="noopener noreferrer">{p.ctaLabel}</a>}
          <div className="tmf-row">
            {p.items.slice(0, 6).map((it, i) => (
              <a key={i} href={it.href} {...ext(it)} className="tmf-ri" tabIndex={open ? 0 : -1} aria-label={it.label}>
                <span className="tmf-rc" style={fill(it.type)}><SocialGlyph type={it.type} image={it.image} fa={it.fa} size={it.type === "zalo" ? 26 : 18} /></span>
                <span className="tmf-rl">{it.label}</span>
              </a>
            ))}
          </div>
        </div>
        {trig("tmf-human", (
          <>
            <span className="tmf-avimg">{p.avatar ? <img src={p.avatar} alt="" /> : <ControlIcon name="chat" size={26} />}</span>
            <span className="tmf-on" aria-hidden="true" />
          </>
        ))}
      </>
    );
  }

  return (
    <div ref={root} className={`tmf${open ? " open" : ""}${p.tpl === 5 ? " tmf-glass" : ""}`} role="complementary" aria-label="Liên hệ nhanh">
      <div className="tmf-wrap tmf-in">{body}</div>
    </div>
  );
}
