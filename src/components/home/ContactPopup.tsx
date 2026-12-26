"use client";
import { useEffect, useRef, useState } from "react";
import "./popup.css";

type State = "idle" | "sending" | "ok";
const ERRORS = {
  loi: "Chưa gửi được. Vui lòng thử lại hoặc gọi trực tiếp cho chúng tôi.",
  cho: "Bạn gửi quá nhiều lần. Vui lòng thử lại sau.",
};

/** Hộp đăng ký nhanh bung ngay dưới nút "Liên hệ" trên đầu trang, thay cho việc cuộn xuống cuối. */
export default function ContactPopup({ services, phone, zalo }: { services: string[]; phone: string; zalo: string }) {
  const box = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [pos, setPos] = useState<{ top: number; right: number } | null>(null);
  const [state, setState] = useState<State>("idle");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const open = pos !== null;

  const close = () => {
    setPos(null);
    opener.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element;
      const link = target.closest<HTMLElement>(".hm-header__cta");
      if (link) {
        // Bắt trước main.js để trang không cuộn xuống khối Liên hệ. Giữ Ctrl/Cmd thì mở như liên kết thường.
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        e.stopPropagation();
        opener.current = link;
        const r = link.getBoundingClientRect();
        setState((s) => (s === "ok" ? "idle" : s));
        setPos((p) => (p ? null : { top: r.bottom + 14, right: Math.max(12, window.innerWidth - r.right - 8) }));
      } else if (!box.current?.contains(target)) setPos(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || !box.current?.classList.contains("is-open")) return;
      setPos(null);
      opener.current?.focus({ preventScroll: true });
    };
    const onResize = () => { if (window.innerWidth > 640) setPos(null); };
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  useEffect(() => {
    if (open) box.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [open]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const form = e.currentTarget;
    const data = new FormData(form);
    const bad: Record<string, string> = {};
    if (!String(data.get("name")).trim()) bad.name = "Vui lòng nhập họ và tên";
    if (!/^[\d\s.+-]{8,}$/.test(String(data.get("phone")).trim())) bad.phone = "Vui lòng nhập số điện thoại";
    if (!data.get("require")) bad.require = "Vui lòng chọn dịch vụ";
    setErrors(bad);
    if (Object.keys(bad).length) return;
    setState("sending");
    let result = "loi";
    try {
      const res = await fetch("/api/lien-he", { method: "POST", body: data, headers: { Accept: "application/json" } });
      result = (await res.json()).state;
    } catch {}
    if (result === "ok") {
      form.reset();
      setState("ok");
    } else {
      setState("idle");
      setErrors({ form: result === "cho" ? ERRORS.cho : ERRORS.loi });
    }
  }

  const clear = (e: React.FormEvent<HTMLFormElement>) => {
    const { name } = e.target as HTMLInputElement;
    setErrors((x) => ({ ...x, [name]: "", form: "" }));
  };
  const field = (name: string) => ({ id: `qt-pop-${name}`, name, "aria-invalid": !!errors[name] });
  const error = (name: string) => errors[name] && <p className="qt-pop__error" role="alert">{errors[name]}</p>;

  return (
    <div ref={box} className={open ? "qt-pop is-open" : "qt-pop"} role="dialog" aria-labelledby="qt-pop-title" data-lenis-prevent=""
      style={pos ? ({ "--top": `${pos.top}px`, "--right": `${pos.right}px` } as React.CSSProperties) : undefined}>
      <button type="button" className="qt-pop__close" onClick={close} aria-label="Đóng">×</button>
      <p className="qt-pop__title" id="qt-pop-title">Nhận tư vấn nhanh</p>
      {state === "ok" && (
        <div className="qt-pop__done" role="status">
          <i>✓</i>
          <b>Đã gửi yêu cầu</b>
          <span>Chúng tôi sẽ liên hệ lại với bạn.</span>
        </div>
      )}
      <form noValidate onSubmit={submit} onInput={clear} hidden={state === "ok"}>
        <label htmlFor="qt-pop-name">Họ tên</label>
        <input {...field("name")} autoComplete="name" maxLength={80} placeholder="Nguyễn Văn A" />
        {error("name")}
        <label htmlFor="qt-pop-phone">Số điện thoại / Zalo</label>
        <input {...field("phone")} type="tel" autoComplete="tel" maxLength={20} placeholder="09xx xxx xxx" />
        {error("phone")}
        <label htmlFor="qt-pop-require">Bạn cần dịch vụ gì?</label>
        <select {...field("require")} defaultValue="">
          <option value="" disabled>— Chọn dịch vụ —</option>
          {services.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        {error("require")}
        {error("form")}
        <button type="submit" className="qt-pop__send" disabled={state === "sending"}>
          {state === "sending" ? "Đang gửi..." : "Đăng ký ngay ↗"}
        </button>
      </form>
      <p className="qt-pop__ways">
        Hoặc <a href={`tel:${phone}`}>gọi trực tiếp</a> · <a href={zalo} target="_blank" rel="noopener">chat Zalo</a>
      </p>
    </div>
  );
}
