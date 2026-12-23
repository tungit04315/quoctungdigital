import type { SVGProps } from "react";

type P = { size?: number } & Omit<SVGProps<SVGSVGElement>, "width" | "height">;
const base = (size: number): SVGProps<SVGSVGElement> => ({ width: size, height: size, viewBox: "0 0 24 24", "aria-hidden": true, focusable: false });

/** Biểu tượng kênh liên hệ vẽ sẵn bằng SVG (không tải thêm thư viện icon). Màu lấy từ `currentColor`. */
export function SocialIcon({ type, size = 22, ...rest }: { type: string } & P) {
  const p = { ...base(size), ...rest };
  switch (type) {
    case "zalo":
      return <svg {...p}><text x="12" y="15.6" textAnchor="middle" fontSize="9.6" fontWeight="800" fontFamily="Arial, Helvetica, sans-serif" fill="currentColor">Zalo</text></svg>;
    case "messenger":
      return <svg {...p} fill="currentColor"><path fillRule="evenodd" d="M12 2C6.5 2 2 6.2 2 11.4c0 2.9 1.4 5.5 3.7 7.2V22l3.4-1.9c.9.3 1.9.4 2.9.4 5.5 0 10-4.2 10-9.4S17.5 2 12 2zM5.9 14.3l4.3-4.6 2.5 2.5 4.3-2.5-4.3 4.6-2.6-2.5z" /></svg>;
    case "facebook":
      return <svg {...p} fill="currentColor"><path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.3-1.6 1.6-1.6H17V3.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4.1 1.5-4.1 4.2v2.5H7.7v3.3h2.8V22h3z" /></svg>;
    case "whatsapp":
      return <svg {...p} fill="currentColor"><path fillRule="evenodd" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm-3.2 5.3c-.3 0-.6.1-.8.4-.5.6-1 1.4-.5 2.5.6 1.5 1.7 3 3.1 4.1 1.3 1.1 2.7 1.7 3.9 1.9.9.2 1.7-.5 2-1.2l.1-.8-1.7-.8-.9 1c-1.1-.4-2.4-1.6-2.9-2.7l.9-.9-.7-1.8z" /></svg>;
    case "telegram":
      return <svg {...p} fill="currentColor"><path d="M21.9 3.4 2.7 10.8c-1.3.5-1.3 1.3-.2 1.6l4.9 1.5 1.9 5.8c.2.6.4.8.8.8.5 0 .7-.2 1-.5l2.4-2.3 4.9 3.6c.9.5 1.5.2 1.8-.8L23.3 5c.3-1.3-.5-1.9-1.4-1.6zM9.4 13.4l9.6-6c.5-.3.9-.1.5.2l-7.8 7.1-.3 3.3z" /></svg>;
    case "tiktok":
      return <svg {...p} fill="currentColor"><path d="M16.6 2h-3.3v13.1a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9a6.1 6.1 0 1 0 5.3 6V8.5a7.4 7.4 0 0 0 4.3 1.4V6.7A4.4 4.4 0 0 1 16.6 2z" /></svg>;
    case "youtube":
      return <svg {...p} fill="currentColor"><path fillRule="evenodd" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8zM10 15V9l5.2 3z" /></svg>;
    case "instagram":
      return <svg {...p} fill="none" stroke="currentColor" strokeWidth="2"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none" /></svg>;
    case "email":
      return <svg {...p} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><rect x="3" y="5" width="18" height="14" rx="2.5" /><path d="m3.8 7.5 8.2 6 8.2-6" /></svg>;
    case "phone":
      return <svg {...p} fill="currentColor"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" /></svg>;
    default:
      return <svg {...p} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.2A8 8 0 1 1 21 12z" /></svg>;
  }
}

/**
 * Biểu tượng của một liên kết. Ưu tiên: ảnh tải lên > Font Awesome > biểu tượng vẽ sẵn theo kênh.
 * - Ảnh tự phủ kín ô chứa (cần ô chứa có position: relative; bo góc kế thừa nên vừa ô tròn).
 *   Truyền `box` (px) khi không có ô chứa riêng (vd. dòng chữ), ảnh sẽ nằm trong khung tròn cỡ đó.
 * - Font Awesome cần stylesheet Font Awesome đã nạp ở layout gốc; cỡ chữ tự theo `size`.
 */
export function SocialGlyph({ type, image, fa, size = 22, box }: { type: string; image?: string; fa?: string; size?: number; box?: number }) {
  if (image) {
    // eslint-disable-next-line @next/next/no-img-element -- ảnh tải lên cục bộ (/uploads)
    const img = <img src={image} alt="" loading="lazy" style={{ display: "block", width: "100%", height: "100%", objectFit: "cover" }} />;
    const fill = { position: "absolute", inset: 0, display: "block", overflow: "hidden", borderRadius: "inherit" } as const;
    return box
      ? <span aria-hidden="true" style={{ position: "relative", display: "block", width: box, height: box, borderRadius: "9999px", overflow: "hidden" }}>{img}</span>
      : <span aria-hidden="true" style={fill}>{img}</span>;
  }
  if (fa) return <i className={`${fa} tmf-gfa`} aria-hidden="true" style={{ fontSize: Math.round(size * (type === "zalo" ? 0.72 : 1)) }} />;
  return <SocialIcon type={type} size={size} />;
}

/** Biểu tượng điều khiển của nút chính. */
export function ControlIcon({ name, size = 24, ...rest }: { name: "chat" | "message" | "close" | "bars" | "dots" } & P) {
  const p = { ...base(size), ...rest, fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as SVGProps<SVGSVGElement>;
  switch (name) {
    case "close": return <svg {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>;
    case "bars": return <svg {...p}><path d="M4 7h16M4 12h16M4 17h16" /></svg>;
    case "dots": return <svg {...p} fill="currentColor" stroke="none"><circle cx="5.5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="18.5" cy="12" r="2" /></svg>;
    case "message": return <svg {...p}><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9.5L5 21v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" /></svg>;
    default: return <svg {...p}><path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9.5L5 21v-4H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z" /><circle cx="8" cy="11" r="1.1" fill="currentColor" /><circle cx="12" cy="11" r="1.1" fill="currentColor" /><circle cx="16" cy="11" r="1.1" fill="currentColor" /></svg>;
  }
}
