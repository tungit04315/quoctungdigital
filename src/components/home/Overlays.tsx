import { SITE } from "@/lib/config";

export default function Overlays() {
  return (
    <>
      <div className="hm-shade" aria-hidden="true" />
      <nav className="hm-dock is-wait" aria-label="Liên hệ nhanh" data-hm-dock-v2="">
        <a className="hm-dock__item" style={{ "--di": "0" } as React.CSSProperties} href="#hm-contact" rel="noopener" data-label="Zalo" aria-label="Zalo">
          <span className="hm-dock__ico hm-dk hm-dk--zalo" style={{ "background": "linear-gradient(180deg,#2f8bff,#0068ff)" } as React.CSSProperties}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <text className="hm-dk-f hm-dk-t" x="12" y="15.4" textAnchor="middle">
                Zalo
              </text>
            </svg>
          </span>
        </a>
        {" "}
        <a className="hm-dock__item hm-dock__item--call" style={{ "--di": "1" } as React.CSSProperties} href={`tel:${SITE.phone}`} data-label={`${SITE.phoneDisplay}`} aria-label={`${SITE.phoneDisplay}`}>
          <span className="hm-dock__ico hm-dk hm-dk--phone hm-dock__ico--call" style={{ "background": "linear-gradient(180deg,#ff4a4f,#e3262d)" } as React.CSSProperties}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path className="hm-dk-s" d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" />
            </svg>
          </span>
        </a>
        {" "}
        <a className="hm-dock__item" style={{ "--di": "2" } as React.CSSProperties} href="#hm-contact" rel="noopener" data-label="Messenger" aria-label="Messenger">
          <span className="hm-dock__ico hm-dk hm-dk--messenger" style={{ "background": "linear-gradient(45deg,#0a7cff,#a033ff 58%,#ff5280 86%,#ff7061)" } as React.CSSProperties}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path className="hm-dk-f" d="M12 3.2c-5 0-8.8 3.6-8.8 8.4 0 2.5 1 4.7 2.8 6.2v3l2.8-1.5c1 .3 2 .4 3.2.4 5 0 8.8-3.6 8.8-8.1S17 3.2 12 3.2z" />
              <path className="hm-dk-m" d="M6.9 14.2l3.4-3.7 1.9 1.9 3.6-1.9-3.4 3.7-1.9-1.9z" />
            </svg>
          </span>
        </a>
        {" "}
        <a className="hm-dock__item hm-dock__item--opt" style={{ "--di": "3" } as React.CSSProperties} href="#hm-contact" rel="noopener" data-label="TikTok" aria-label="TikTok">
          <span className="hm-dock__ico hm-dk hm-dk--tiktok" style={{ "background": "linear-gradient(180deg,#2a2a2e,#0c0c0e)" } as React.CSSProperties}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path className="hm-dk-f" d="M16.4 6.2A4.2 4.2 0 0115.4 3.5h-3v11.9a2.5 2.5 0 11-1.8-2.4V9.9a5.5 5.5 0 104.8 5.5V9.4a7 7 0 004.1 1.3V7.8a4.2 4.2 0 01-3.1-1.6z" />
            </svg>
          </span>
        </a>
        {" "}
        <a className="hm-dock__item hm-dock__item--opt" style={{ "--di": "4" } as React.CSSProperties} href="#hm-contact" rel="noopener" data-label="Youtube" aria-label="Youtube">
          <span className="hm-dock__ico hm-dk hm-dk--youtube" style={{ "background": "linear-gradient(180deg,#ff4040,#e00000)" } as React.CSSProperties}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path className="hm-dk-f" d="M8.6 6.4v11.2l9.2-5.6z" />
            </svg>
          </span>
        </a>
        {" "}
        <a className="hm-dock__item hm-dock__item--opt" style={{ "--di": "5" } as React.CSSProperties} href="#hm-contact" rel="noopener" data-label="Cửa hàng" aria-label="Cửa hàng">
          <span className="hm-dock__ico hm-dk hm-dk--store" style={{ "background": "linear-gradient(180deg,#ffb020,#f08c00)" } as React.CSSProperties}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path className="hm-dk-s" d="M5.5 8.5h13l-1 11h-11z" />
              <path className="hm-dk-s" d="M9 8.5V7a3 3 0 016 0v1.5" />
            </svg>
          </span>
        </a>
        {" "}
        <a className="hm-dock__item" style={{ "--di": "6" } as React.CSSProperties} href="#hm-contact" rel="noopener" data-label="Thanh toán" aria-label="Thanh toán">
          <span className="hm-dock__ico hm-dk hm-dk--bank" style={{ "background": "linear-gradient(180deg,#34c759,#1f9d45)" } as React.CSSProperties}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path className="hm-dk-s" d="M4 9.5L12 5l8 4.5zM5.5 10v6.5M9.8 10v6.5M14.2 10v6.5M18.5 10v6.5M4 19h16" />
            </svg>
          </span>
        </a>
        {" "}
        <a className="hm-dock__item hm-dock__item--ai" style={{ "--di": "7" } as React.CSSProperties} href="#hm-contact" rel="noopener" data-label="Trợ lý AI" aria-label="Trợ lý AI">
          <span className="hm-dock__ico hm-dk hm-dk--ai" style={{ "background": "linear-gradient(135deg,#4f7cff,#9b4dff 48%,#ec4899 100%)" } as React.CSSProperties}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path className="hm-dk-f hm-dk-st1" d="M10.2 3.2c.6 4 2.4 5.8 6.4 6.4-4 .6-5.8 2.4-6.4 6.4-.6-4-2.4-5.8-6.4-6.4 4-.6 5.8-2.4 6.4-6.4z" />
              <path className="hm-dk-f hm-dk-st2" d="M17.4 12.6c.35 2.2 1.25 3.1 3.4 3.4-2.15.3-3.05 1.2-3.4 3.4-.35-2.2-1.25-3.1-3.4-3.4 2.15-.3 3.05-1.2 3.4-3.4z" />
              <circle className="hm-dk-f hm-dk-st3" cx="18.2" cy="6.2" r="1.35" />
            </svg>
          </span>
          {" "}
          <span className="hm-dock__ai-txt">
            {"Bạn có thắc mắc? "}
            <b>
              Hỏi AI ngay!
            </b>
          </span>
        </a>
        {" "}
        <span className="hm-dock__sep" aria-hidden="true" />
        {" "}
        <button type="button" className="hm-dock__item hm-dock__item--menu" style={{ "--di": "8" } as React.CSSProperties} data-hm-menu-toggle="" data-label="Danh mục" aria-label="Danh mục">
          <span className="hm-dock__ico hm-dock__ico--menu">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 8h14M5 16h14" />
            </svg>
          </span>
        </button>
      </nav>
      <div className="hm-lightbox" aria-hidden="true">
        <button type="button" className="hm-lightbox__close" aria-label="Đóng">
          <svg viewBox="0 0 24 24">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        {" "}
        <img src="/home/assets/470f22af41a0.gif" alt="" />
      </div>
    </>
  );
}
