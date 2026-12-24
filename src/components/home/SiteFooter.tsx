import { SITE } from "@/lib/config";

export default function SiteFooter() {
  return (
      <footer className="hm-footer hm-sheet" id="hm-footer" data-hm-theme="dark" style={{ "--sh": "1.0000" } as React.CSSProperties}>
        <div className="hm-wrap">
          <div className="hm-footer__cta">
            <div className="hm-footer__glow" aria-hidden="true" />
            {" "}
            <div className="hm-footer__main">
              <span className="hm-kicker">
                Liên hệ
              </span>
              {" "}
              <p className="hm-footer__head">
                Sẵn sàng bắt đầu dự án cùng QUỐC TÙNG DIGITAL?
              </p>
              {" "}
              <a className="hm-footer__big" href={`tel:${SITE.phone}`} data-hm-magnetic="">
                <span>
                  {SITE.phoneDisplay}
                </span>
                {" "}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </a>
              {" "}
              <a className="hm-footer__mail" href={`mailto:${SITE.email}`}>
                {SITE.email}
              </a>
            </div>
            {" "}
            <div className="hm-footer__acts">
              <a className="hm-footer__act" href="#hm-contact" rel="noopener">
                <span className="hm-footer__ico">
                  <img src="/home/assets/93e9b331e99d.webp" alt="Zalo" loading="lazy" />
                </span>
                {" "}
                <span className="hm-footer__act-text">
                  <strong>
                    Zalo
                  </strong>
                  <em>
                    Nhắn tin nhanh
                  </em>
                </span>
              </a>
              {" "}
              <a className="hm-footer__act" href={`tel:${SITE.phone}`}>
                <span className="hm-footer__ico hm-footer__ico--red">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" />
                  </svg>
                </span>
                {" "}
                <span className="hm-footer__act-text">
                  <strong>
                    Gọi điện
                  </strong>
                  <em>
                    Tư vấn trực tiếp
                  </em>
                </span>
              </a>
              {" "}
              <a className="hm-footer__act" href="#hm-contact" rel="noopener">
                <span className="hm-footer__ico">
                  <img src="/home/assets/1ed1e19f94b6.webp" alt="Messenger" loading="lazy" />
                </span>
                {" "}
                <span className="hm-footer__act-text">
                  <strong>
                    Messenger
                  </strong>
                  <em>
                    Trò chuyện qua Facebook
                  </em>
                </span>
              </a>
              {" "}
              <a className="hm-footer__act" href="#hm-packages">
                <span className="hm-footer__ico hm-footer__ico--dark">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M7 17L17 7M9 7h8v8" />
                  </svg>
                </span>
                {" "}
                <span className="hm-footer__act-text">
                  <strong>
                    Đặt thiết kế
                  </strong>
                  <em>
                    Nhận báo giá chi tiết
                  </em>
                </span>
              </a>
            </div>
          </div>
          {" "}
          <div className="hm-footer__grid">
            <div className="hm-footer__brand">
              <a href="#hm-contact" className="hm-footer__logo" title="QUỐC TÙNG DIGITAL">
                <img src="/home/assets/0b4ee8c6e70f.svg" alt="Quốc Tùng Digital" loading="lazy" />
              </a>
              {" "}
              <div className="hm-footer__info hm-rich">
                <p style={{ "fontSize": "13px", "lineHeight": "1.8" } as React.CSSProperties}>
                  <span style={{ "lineHeight": "1" } as React.CSSProperties}>
                    <span style={{ "fontSize": "16px" } as React.CSSProperties}>
                      <strong>
                        QUỐC TÙNG DIGITAL
                      </strong>
                    </span>
                  </span>
                  <br />
                  {" "}
                  {" "}
                  <svg fill="currentColor" height="14" style={{ "verticalAlign": "middle" } as React.CSSProperties} viewBox="0 0 576 512" width="14" xmlns="http://www.w3.org/2000/svg">
                    <path d="M408 120c0 54.6-73.1 151.9-105.2 192c-7.7 9.6-22 9.6-29.6 0C241.1 271.9 168 174.6 168 120C168 53.7 221.7 0 288 0s120 53.7 120 120zm8 80.4c3.5-6.9 6.7-13.8 9.6-20.6c.5-1.2 1-2.5 1.5-3.7l116-46.4C558.9 123.4 576 135 576 152v270.8c0 9.8-6 18.6-15.1 22.3L416 503v-302.6zM137.6 138.3c2.4 14.1 7.2 28.3 12.8 41.5c2.9 6.8 6.1 13.7 9.6 20.6v251.4L32.9 502.7C17.1 509 0 497.4 0 480.4V209.6c0-9.8 6-18.6 15.1-22.3l122.6-49zM327.8 332c13.9-17.4 35.7-45.7 56.2-77v249.3L192 449.4V255c20.5 31.3 42.3 59.6 56.2 77c20.5 25.6 59.1 25.6 79.6 0zM288 152a40 40 0 1 0 0-80 40 40 0 1 0 0 80z" />
                  </svg>
                  <strong />
                  {" "}
                  <span style={{ "fontSize": "13px", "lineHeight": "1.8" } as React.CSSProperties}>
                    <span style={{ "color": "#7d7d7d" } as React.CSSProperties}>
                      {"Địa chỉ: "}
                    </span>
                  </span>
                  {SITE.address}
                  <br />
                  {" "}
                  {" "}
                  <svg fill="currentColor" height="14" style={{ "verticalAlign": "middle" } as React.CSSProperties} viewBox="0 0 512 512" width="14" xmlns="http://www.w3.org/2000/svg">
                    <path d="M164.9 24.6c-7.7-18.6-28-28.5-47.4-23.2l-88 24C12.1 30.2 0 46 0 64C0 311.4 200.6 512 448 512c18 0 33.8-12.1 38.6-29.5l24-88c5.3-19.4-4.6-39.7-23.2-47.4l-96-40c-16.3-6.8-35.2-2.1-46.3 11.6L304.7 368C234.3 334.7 177.3 277.7 144 207.3L193.3 167c13.7-11.2 18.4-30 11.6-46.3l-40-96z" />
                  </svg>
                  <strong>
                    <span style={{ "display": "none" } as React.CSSProperties} />
                  </strong>
                  {" "}
                  <span style={{ "fontSize": "13px", "lineHeight": "1.8" } as React.CSSProperties}>
                    <span style={{ "color": "#7d7d7d" } as React.CSSProperties}>
                      {"Điện thoại: "}
                    </span>
                  </span>
                  {SITE.phoneDisplay}
                  <br />
                  {" "}
                  {" "}
                  <svg fill="currentColor" height="14" style={{ "verticalAlign": "middle" } as React.CSSProperties} viewBox="0 0 512 512" width="14" xmlns="http://www.w3.org/2000/svg">
                    <path d="M48 64C21.5 64 0 85.5 0 112c0 15.1 7.1 29.3 19.2 38.4L236.8 313.6c11.4 8.5 27 8.5 38.4 0L492.8 150.4c12.1-9.1 19.2-23.3 19.2-38.4c0-26.5-21.5-48-48-48L48 64zM0 176V384c0 35.3 28.7 64 64 64h384c35.3 0 64-28.7 64-64V176L294.4 339.2c-22.8 17.1-54 17.1-76.8 0L0 176z" />
                  </svg>
                  <strong />
                  {" "}
                  <span style={{ "fontSize": "13px", "lineHeight": "1.8" } as React.CSSProperties}>
                    <span style={{ "color": "#7d7d7d" } as React.CSSProperties}>
                      Email:
                    </span>
                  </span>
                  {" "}{SITE.email}
                  <a href={`mailto:${SITE.email}`} />
                  <br />
                </p>
                {" "}
              </div>
            </div>
            {" "}
            <div className="hm-footer__col">
              <h3 className="hm-label">
                Liên kết
              </h3>
              {" "}
              <ul>
                <li>
                  <a href="#hm-services" title="Tải phần mềm Quản lý Dịch Vụ">
                    Tải phần mềm Quản lý Dịch Vụ
                  </a>
                </li>
                {" "}
                <li>
                  <a href="#hm-app" title="Phần mềm Mail Server">
                    Phần mềm Mail Server
                  </a>
                </li>
                {" "}
                <li>
                  <a href="#hm-services" title="Các thiết kế ">
                    {"Các thiết kế "}
                  </a>
                </li>
                {" "}
                <li>
                  <a href="#hm-contact" title="Chính sách hợp tác">
                    Chính sách hợp tác
                  </a>
                </li>
                {" "}
                <li>
                  <a href="#hm-contact" title="Cộng tác viên">
                    Cộng tác viên
                  </a>
                </li>
                {" "}
                <li>
                  <a href="#hm-contact" title="Tuyển dụng">
                    Tuyển dụng
                  </a>
                </li>
                {" "}
                <li>
                  <a href="#hm-contact" title="Hướng dẫn quản trị">
                    Hướng dẫn quản trị
                  </a>
                </li>
                {" "}
                <li>
                  <a href="#hm-contact" title="Thông tin chuyển khoản">
                    Thông tin chuyển khoản
                  </a>
                </li>
                {" "}
                <li>
                  <a href="#hm-packages" title="Báo giá">
                    Báo giá
                  </a>
                </li>
                {" "}
                <li>
                  <a href="#hm-news" title="Tin tức">
                    Tin tức
                  </a>
                </li>
              </ul>
            </div>
            {" "}
            <div className="hm-footer__col">
              <h3 className="hm-label">
                Chính sách
              </h3>
              {" "}
              <ul>
                <li>
                  <a href="#hm-contact" title="Thông tin xuất hoá đơn">
                    Thông tin xuất hoá đơn
                  </a>
                </li>
                {" "}
                <li>
                  <a href="#hm-contact" title="Thông tin thanh toán công ty">
                    Thông tin thanh toán công ty
                  </a>
                </li>
                {" "}
                <li>
                  <a href="#hm-contact" title="Chính sách bảo hàng">
                    Chính sách bảo hàng
                  </a>
                </li>
                {" "}
                <li>
                  <a href="#hm-contact" title="Chính sách hỗ trợ">
                    Chính sách hỗ trợ
                  </a>
                </li>
                {" "}
                <li>
                  <a href="#hm-contact" title="Chính sách bảo mật">
                    Chính sách bảo mật
                  </a>
                </li>
                {" "}
                <li>
                  <a href="#hm-contact" title="Điều khoản sử dụng">
                    Điều khoản sử dụng
                  </a>
                </li>
              </ul>
            </div>
            {" "}
            <div className="hm-footer__col">
              <h3 className="hm-label">
                Facebook
              </h3>
              {" "}
              <a className="hm-footer__fb" href="#hm-contact" rel="noopener">
                <img src="/home/assets/d254f45a25bf.svg" alt="Ảnh trang mạng xã hội mẫu" loading="lazy" />
              </a>
              {" "}
              <div className="hm-footer__social">
                <a href="#hm-contact" rel="noopener" title="">
                  <img src="/home/assets/b6b912790869.webp" alt="" loading="lazy" />
                </a>
                {" "}
                <a href="#hm-contact" rel="noopener" title="">
                  <img src="/home/assets/28f9c22e405b.webp" alt="" loading="lazy" />
                </a>
                {" "}
                <a href="#hm-contact" rel="noopener" title="">
                  <img src="/home/assets/7278c44ee843.webp" alt="" loading="lazy" />
                </a>
              </div>
            </div>
          </div>
          {" "}
          <div className="hm-footer__bottom">
            <span>
              © 2026 QUỐC TÙNG DIGITAL
            </span>
            {" "}
            <button type="button" className="hm-totop" data-hm-totop="">
              <span>
                Lên đầu trang
              </span>
              {" "}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 19V5M6 11l6-6 6 6" />
              </svg>
            </button>
          </div>
        </div>
      </footer>
  );
}
