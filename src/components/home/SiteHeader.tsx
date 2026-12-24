import { SITE } from "@/lib/config";

export default function SiteHeader() {
  return (
    <>
      <header className="hm-header" id="hm-header">
        <div className="hm-header__inner">
          <a className="hm-header__logo" href="#hm-contact" title="QUỐC TÙNG DIGITAL">
            <img src="/home/assets/0b4ee8c6e70f.svg" alt="Quốc Tùng Digital" width="208" height="145" />
          </a>
          {" "}
          <nav className="hm-header__nav" aria-label="Menu chính" data-hm-nav="">
            <span className="hm-header__pill" aria-hidden="true" style={{ "width": "88px" } as React.CSSProperties} />
            {" "}
            <a className="hm-nav-top" href="#hm-intro">
              Về chúng tôi
            </a>
            {" "}
            <div className="hm-nav-item has-sub">
              <a className="hm-nav-top" href="#hm-services">
                <span>
                  Thiết kế Website
                </span>
                <svg className="hm-nav-chev" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M2.5 4.5 6 8l3.5-3.5" />
                </svg>
              </a>
              {" "}
              <div className="hm-nav-dd" role="menu">
                <a className="hm-nav-sub" href="#hm-services" title="Giới thiệu dịch vụ">
                  Giới thiệu dịch vụ
                </a>
                {" "}
                <a className="hm-nav-sub" href="#hm-contact" title="Chức năng Website">
                  Chức năng Website
                </a>
              </div>
            </div>
            {" "}
            <div className="hm-nav-item has-sub">
              <a className="hm-nav-top" href="#hm-services">
                <span>
                  Dịch vụ
                </span>
                <svg className="hm-nav-chev" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M2.5 4.5 6 8l3.5-3.5" />
                </svg>
              </a>
              {" "}
              <div className="hm-nav-dd" role="menu">
                <a className="hm-nav-sub" href="#hm-services" title="Giải pháp thiết kế website chuyên nghiệp, chuẩn SEO tại Quốc Tùng Digital">
                  <span className="hm-brand-wrap">
                    {"Dịch vụ thiết kế website chuyên nghiệp, chuẩn SEO tại "}
                    <span className="hm-brand">
                      Quốc Tùng Digital
                    </span>
                  </span>
                </a>
                {" "}
                <a className="hm-nav-sub" href="#hm-services" title="Thiết kế logo">
                  Thiết kế logo
                </a>
                {" "}
                <a className="hm-nav-sub" href="#hm-services" title="Thiết kế hồ sơ năng lực">
                  Thiết kế hồ sơ năng lực
                </a>
                {" "}
                <a className="hm-nav-sub" href="#hm-contact" title="Chăm sóc Website">
                  Chăm sóc Website
                </a>
              </div>
            </div>
            {" "}
            <div className="hm-nav-item has-sub">
              <a className="hm-nav-top" href="#hm-projects">
                <span>
                  Dự án thực hiện
                </span>
                <svg className="hm-nav-chev" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M2.5 4.5 6 8l3.5-3.5" />
                </svg>
              </a>
              {" "}
              <div className="hm-nav-dd" role="menu">
                <a className="hm-nav-sub" href="#hm-services" title="Thiết Kế Website">
                  Thiết Kế Website
                </a>
                {" "}
                <a className="hm-nav-sub" href="#hm-services" title="Thiết kế Logo">
                  Thiết kế Logo
                </a>
                {" "}
                <a className="hm-nav-sub" href="#hm-contact" title="Hồ sơ năng lực">
                  Hồ sơ năng lực
                </a>
                {" "}
                <a className="hm-nav-sub" href="#hm-contact" title="Nhận diện thương hiệu">
                  Nhận diện thương hiệu
                </a>
              </div>
            </div>
            {" "}
            <div className="hm-nav-item has-sub">
              <a className="hm-nav-top" href="#hm-news">
                <span>
                  Kiến thức
                </span>
                <svg className="hm-nav-chev" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M2.5 4.5 6 8l3.5-3.5" />
                </svg>
              </a>
              {" "}
              <div className="hm-nav-dd" role="menu">
                <a className="hm-nav-sub" href="#hm-contact" title="Chức năng website">
                  Chức năng website
                </a>
                {" "}
                <a className="hm-nav-sub" href="#hm-news" title="Kiến thức website">
                  Kiến thức website
                </a>
                {" "}
                <a className="hm-nav-sub" href="#hm-contact" title="Hướng dẫn quản trị Website">
                  Hướng dẫn quản trị Website
                </a>
                {" "}
                <a className="hm-nav-sub" href="#hm-contact" title="Email Server">
                  Email Server
                </a>
                {" "}
                <a className="hm-nav-sub" href="#hm-contact" title="Tiện ích độc quyền">
                  Tiện ích độc quyền
                </a>
              </div>
            </div>
            {" "}
            <div className="hm-nav-item has-sub">
              <a className="hm-nav-top" href="#hm-news">
                <span>
                  Tin tức
                </span>
                <svg className="hm-nav-chev" viewBox="0 0 12 12" aria-hidden="true">
                  <path d="M2.5 4.5 6 8l3.5-3.5" />
                </svg>
              </a>
              {" "}
              <div className="hm-nav-dd" role="menu">
                <a className="hm-nav-sub" href="#hm-news" title="Công nghệ AI">
                  Công nghệ AI
                </a>
                {" "}
                <a className="hm-nav-sub" href="#hm-contact" title="Các phiên bản Update">
                  Các phiên bản Update
                </a>
                {" "}
                <a className="hm-nav-sub" href="#hm-news" title={"Công nghệ & thị trường"}>
                  {"Công nghệ & thị trường"}
                </a>
                {" "}
                <a className="hm-nav-sub" href="#hm-contact" title="Website">
                  Website
                </a>
                {" "}
                <a className="hm-nav-sub" href="#hm-contact" title="Kinh tế">
                  Kinh tế
                </a>
              </div>
            </div>
            {" "}
            <a className="hm-nav-top" href="#hm-reel">
              Video
            </a>
            {" "}
            <a className="hm-nav-top" href="#hm-app">
              Phần mềm
            </a>
            {" "}
            <a className="hm-nav-top" href="#hm-news">
              Công nghệ AI
            </a>
          </nav>
          {" "}
          <div className="hm-header__right">
            <a className="hm-header__login" href="#hm-feedback" rel="noopener" title="Đăng nhập khách hàng">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c1.5-3.6 4.5-5.5 8-5.5s6.5 1.9 8 5.5" />
              </svg>
              {" "}
              <span>
                Đăng nhập
              </span>
            </a>
            {" "}
            <a className="hm-header__cta" href="#hm-contact" data-hm-magnetic="">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3.5c-4.97 0-9 3.47-9 7.75 0 1.83.74 3.5 1.97 4.83L4.2 19.6a.6.6 0 00.78.75l3.84-1.42c.99.3 2.06.47 3.18.47 4.97 0 9-3.47 9-7.75S16.97 3.5 12 3.5z" />
                <circle cx="8.2" cy="11.3" r="1.25" />
                <circle cx="12" cy="11.3" r="1.25" />
                <circle cx="15.8" cy="11.3" r="1.25" />
              </svg>
              {" "}
              <span>
                Liên hệ
              </span>
            </a>
            {" "}
            <button type="button" className="hm-burger" aria-label="Danh mục" aria-expanded="false" data-hm-menu-toggle="">
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>
      <div className="hm-menu" id="hm-menu" aria-hidden="true" data-lenis-prevent="">
        <div className="hm-menu__bg" />
        {" "}
        <div className="hm-menu__glow" aria-hidden="true" />
        {" "}
        <div className="hm-menu__inner">
          <ol className="hm-menu__list">
            <li className="hm-menu__item" data-hm-sub="hm-sub-0">
              <a href="#hm-contact" title="Trang chủ" style={{ "--d": "0.000s" } as React.CSSProperties}>
                <span className="hm-menu__num">
                  01
                </span>
                {" "}
                <span className="hm-menu__label">
                  Trang chủ
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </li>
            {" "}
            <li className="hm-menu__item" data-hm-sub="hm-sub-1">
              <a href="#hm-intro" title="Về chúng tôi" style={{ "--d": "0.035s" } as React.CSSProperties}>
                <span className="hm-menu__num">
                  02
                </span>
                {" "}
                <span className="hm-menu__label">
                  Về chúng tôi
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </li>
            {" "}
            <li className="hm-menu__item has-sub" data-hm-sub="hm-sub-2">
              <a href="#hm-services" title="Thiết kế Website" style={{ "--d": "0.070s" } as React.CSSProperties}>
                <span className="hm-menu__num">
                  03
                </span>
                {" "}
                <span className="hm-menu__label">
                  Thiết kế Website
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </li>
            {" "}
            <li className="hm-menu__item has-sub" data-hm-sub="hm-sub-3">
              <a href="#hm-services" title="Dịch vụ" style={{ "--d": "0.105s" } as React.CSSProperties}>
                <span className="hm-menu__num">
                  04
                </span>
                {" "}
                <span className="hm-menu__label">
                  Dịch vụ
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </li>
            {" "}
            <li className="hm-menu__item has-sub" data-hm-sub="hm-sub-4">
              <a href="#hm-projects" title="Dự án thực hiện" style={{ "--d": "0.140s" } as React.CSSProperties}>
                <span className="hm-menu__num">
                  05
                </span>
                {" "}
                <span className="hm-menu__label">
                  Dự án thực hiện
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </li>
            {" "}
            <li className="hm-menu__item" data-hm-sub="hm-sub-5">
              <a href="#hm-packages" title="Đánh giá" style={{ "--d": "0.175s" } as React.CSSProperties}>
                <span className="hm-menu__num">
                  06
                </span>
                {" "}
                <span className="hm-menu__label">
                  Đánh giá
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </li>
            {" "}
            <li className="hm-menu__item" data-hm-sub="hm-sub-6">
              <a href="#hm-contact" title="Hoạt động" style={{ "--d": "0.210s" } as React.CSSProperties}>
                <span className="hm-menu__num">
                  07
                </span>
                {" "}
                <span className="hm-menu__label">
                  Hoạt động
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </li>
            {" "}
            <li className="hm-menu__item has-sub" data-hm-sub="hm-sub-7">
              <a href="#hm-news" title="Kiến thức" style={{ "--d": "0.245s" } as React.CSSProperties}>
                <span className="hm-menu__num">
                  08
                </span>
                {" "}
                <span className="hm-menu__label">
                  Kiến thức
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </li>
            {" "}
            <li className="hm-menu__item has-sub" data-hm-sub="hm-sub-8">
              <a href="#hm-news" title="Tin tức" style={{ "--d": "0.280s" } as React.CSSProperties}>
                <span className="hm-menu__num">
                  09
                </span>
                {" "}
                <span className="hm-menu__label">
                  Tin tức
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </li>
            {" "}
            <li className="hm-menu__item" data-hm-sub="hm-sub-9">
              <a href="#hm-reel" title="Video" style={{ "--d": "0.315s" } as React.CSSProperties}>
                <span className="hm-menu__num">
                  10
                </span>
                {" "}
                <span className="hm-menu__label">
                  Video
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </li>
            {" "}
            <li className="hm-menu__item" data-hm-sub="hm-sub-10">
              <a href="#hm-app" title="Phần mềm" style={{ "--d": "0.350s" } as React.CSSProperties}>
                <span className="hm-menu__num">
                  11
                </span>
                {" "}
                <span className="hm-menu__label">
                  Phần mềm
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </li>
            {" "}
            <li className="hm-menu__item" data-hm-sub="hm-sub-11">
              <a href="#hm-news" title="Công nghệ AI" style={{ "--d": "0.385s" } as React.CSSProperties}>
                <span className="hm-menu__num">
                  12
                </span>
                {" "}
                <span className="hm-menu__label">
                  Công nghệ AI
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </li>
            {" "}
            <li className="hm-menu__item" data-hm-sub="hm-sub-12">
              <a href="#hm-contact" title="Tuyển dụng" style={{ "--d": "0.420s" } as React.CSSProperties}>
                <span className="hm-menu__num">
                  13
                </span>
                {" "}
                <span className="hm-menu__label">
                  Tuyển dụng
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </li>
            {" "}
            <li className="hm-menu__item" data-hm-sub="hm-sub-13">
              <a href="#hm-app" title="Tải phần mềm quản lý" style={{ "--d": "0.455s" } as React.CSSProperties}>
                <span className="hm-menu__num">
                  14
                </span>
                {" "}
                <span className="hm-menu__label">
                  Tải phần mềm quản lý
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </li>
            {" "}
            <li className="hm-menu__item is-contact" data-hm-sub="hm-sub-14">
              <a href="#hm-contact" title="Liên hệ" style={{ "--d": "0.490s" } as React.CSSProperties}>
                <span className="hm-menu__num">
                  15
                </span>
                {" "}
                <span className="hm-menu__label">
                  Liên hệ
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
              </a>
            </li>
          </ol>
          {" "}
          <div className="hm-menu__subs">
            <ul className="hm-menu__sub" id="hm-sub-2">
              <li>
                <a href="#hm-services" title="Giới thiệu dịch vụ">
                  Giới thiệu dịch vụ
                </a>
              </li>
              {" "}
              <li>
                <a href="#hm-contact" title="Chức năng Website">
                  Chức năng Website
                </a>
              </li>
            </ul>
            {" "}
            <ul className="hm-menu__sub" id="hm-sub-3">
              <li>
                <a href="#hm-services" title="Giải pháp thiết kế website chuyên nghiệp, chuẩn SEO tại Quốc Tùng Digital">
                  Giải pháp thiết kế website chuyên nghiệp, chuẩn SEO tại Quốc Tùng Digital
                </a>
              </li>
              {" "}
              <li>
                <a href="#hm-services" title="Thiết kế logo">
                  Thiết kế logo
                </a>
              </li>
              {" "}
              <li>
                <a href="#hm-services" title="Thiết kế hồ sơ năng lực">
                  Thiết kế hồ sơ năng lực
                </a>
              </li>
              {" "}
              <li>
                <a href="#hm-contact" title="Chăm sóc Website">
                  Chăm sóc Website
                </a>
              </li>
            </ul>
            {" "}
            <ul className="hm-menu__sub" id="hm-sub-4">
              <li>
                <a href="#hm-services" title="Thiết Kế Website">
                  Thiết Kế Website
                </a>
              </li>
              {" "}
              <li>
                <a href="#hm-services" title="Thiết kế Logo">
                  Thiết kế Logo
                </a>
              </li>
              {" "}
              <li>
                <a href="#hm-contact" title="Hồ sơ năng lực">
                  Hồ sơ năng lực
                </a>
              </li>
              {" "}
              <li>
                <a href="#hm-contact" title="Nhận diện thương hiệu">
                  Nhận diện thương hiệu
                </a>
              </li>
            </ul>
            {" "}
            <ul className="hm-menu__sub" id="hm-sub-7">
              <li>
                <a href="#hm-contact" title="Chức năng website">
                  Chức năng website
                </a>
              </li>
              {" "}
              <li>
                <a href="#hm-news" title="Kiến thức website">
                  Kiến thức website
                </a>
              </li>
              {" "}
              <li>
                <a href="#hm-contact" title="Hướng dẫn quản trị Website">
                  Hướng dẫn quản trị Website
                </a>
              </li>
              {" "}
              <li>
                <a href="#hm-contact" title="Email Server">
                  Email Server
                </a>
              </li>
              {" "}
              <li>
                <a href="#hm-contact" title="Tiện ích độc quyền">
                  Tiện ích độc quyền
                </a>
              </li>
            </ul>
            {" "}
            <ul className="hm-menu__sub" id="hm-sub-8">
              <li>
                <a href="#hm-news" title="Công nghệ AI">
                  Công nghệ AI
                </a>
              </li>
              {" "}
              <li>
                <a href="#hm-contact" title="Các phiên bản Update">
                  Các phiên bản Update
                </a>
              </li>
              {" "}
              <li>
                <a href="#hm-news" title={"Công nghệ & thị trường"}>
                  {"Công nghệ & thị trường"}
                </a>
              </li>
              {" "}
              <li>
                <a href="#hm-contact" title="Website">
                  Website
                </a>
              </li>
              {" "}
              <li>
                <a href="#hm-contact" title="Kinh tế">
                  Kinh tế
                </a>
              </li>
            </ul>
          </div>
          {" "}
          <aside className="hm-menu__aside">
            <form className="hm-search" action="#" method="get" role="search">
              <input type="text" name="keyword" id="hm-keyword" placeholder="Tìm kiếm dịch vụ" autoComplete="off" />
              {" "}
              <button type="submit" aria-label="Tìm kiếm">
                <svg viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-4-4" />
                </svg>
              </button>
            </form>
            {" "}
            <div className="hm-menu__contact">
              <span className="hm-label">
                Liên hệ
              </span>
              {" "}
              <a href={`tel:${SITE.phone}`}>
                {SITE.phoneDisplay}
              </a>
              {" "}
              <a href={`mailto:${SITE.email}`}>
                {SITE.email}
              </a>
            </div>
            {" "}
            <div className="hm-menu__app">
              <span className="hm-label">
                Tải phần mềm quản lý
              </span>
              {" "}
              <div className="hm-menu__dl" data-hm-osgroup="">
                <a href="#hm-contact" data-hm-os="mac" rel="noopener" className="is-main">
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                    <path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.5-1-2.5-3.9zM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4z" />
                  </svg>
                  <span>
                    macOS
                  </span>
                </a>
                <a className="" href="#hm-contact" data-hm-os="win" rel="noopener">
                  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                    <path d="M3 5.1 10.4 4v7.2H3zM11.3 3.9 21 2.5v8.7h-9.7zM3 12.1h7.4v7.2L3 18.2zM11.3 12.1H21v8.6l-9.7-1.4z" />
                  </svg>
                  <span>
                    Windows
                  </span>
                </a>
              </div>
              {" "}
              <a className="hm-menu__app-m" href="#hm-app" rel="noopener">
                Xem phần mềm cho máy tính
              </a>
            </div>
            {" "}
            <div className="hm-menu__social">
              <a href="#hm-contact" rel="noopener" title="">
                <img src="/home/assets/20e8ebd99e5e.webp" alt="" loading="lazy" />
              </a>
              {" "}
              <a href="#hm-contact" rel="noopener" title="">
                <img src="/home/assets/c8f5b9f6c124.webp" alt="" loading="lazy" />
              </a>
              {" "}
              <a href="#hm-contact" rel="noopener" title="">
                <img src="/home/assets/81e2d53ef1a0.webp" alt="" loading="lazy" />
              </a>
            </div>
            {" "}
            <div className="hm-lang">
              <a href="#hm-contact" id="vi">
                VI
              </a>
              {" "}
              <a href="#hm-contact" id="en">
                EN
              </a>
              {" "}
              <a href="#hm-contact" id="zh-CN">
                CN
              </a>
              {" "}
              <a href="#hm-contact" id="ja">
                JP
              </a>
              {" "}
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
