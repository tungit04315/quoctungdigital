export default function AppSection() {
  return (
      <section className="hm-app" id="hm-app" data-hm-dot="Phần mềm quản lý">
        <div className="hm-wrap hm-app__inner">
          <div className="hm-app__text">
            <span className="hm-kicker">
              Phần mềm cho khách hàng
            </span>
            {" "}
            <h2 className="hm-title hm-app__title">
              Quản lý dịch vụ
              <br />
              <em>
                ngay trên máy tính
              </em>
            </h2>
            {" "}
            <p className="hm-app__lead">
              {"Sau khi bàn giao, mọi thứ của bạn nằm gọn trong phần mềm "}
              <span className="hm-brand">
                Quốc Tùng Digital
              </span>
              : hạn dịch vụ, hoá đơn, yêu cầu hỗ trợ và tiến độ dự án, kèm trợ lý AI trả lời ngay về tài khoản của bạn.
            </p>
            {" "}
            <div className="hm-app__pills">
              <span>
                <i />
                Miễn phí cho khách hàng
              </span>
              {" "}
              <span>
                <i />
                Windows và macOS
              </span>
              {" "}
              <span>
                <i />
                Tự cập nhật bản mới
              </span>
            </div>
            {" "}
            <ul className="hm-app__list">
              <li>
                <span className="hm-app__ico">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <circle cx="12" cy="13" r="8" />
                    <path d="M12 9v4l2.5 2.5M9 2h6" />
                  </svg>
                </span>
                {" "}
                <span>
                  <b>
                    Nhắc hạn tự động
                  </b>
                  Biết trước khi tên miền, hosting sắp hết hạn và gia hạn trong vài bước.
                </span>
              </li>
              {" "}
              <li>
                <span className="hm-app__ico">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 5h16v11H9l-5 4z" />
                    <path d="M8 10h8M8 13h5" />
                  </svg>
                </span>
                {" "}
                <span>
                  <b>
                    Hỗ trợ trong một chạm
                  </b>
                  Gửi yêu cầu và xem kỹ thuật trả lời ngay trong phần mềm.
                </span>
              </li>
              {" "}
              <li>
                <span className="hm-app__ico">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z" />
                    <path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" />
                  </svg>
                </span>
                {" "}
                <span>
                  <b>
                    Trợ lý AI
                  </b>
                  Hỏi về dịch vụ, đơn hàng, bảng giá và nhận câu trả lời tức thì.
                </span>
              </li>
            </ul>
            {" "}
            <div className="hm-app__dl" data-hm-osgroup="">
              <a className="hm-btn hm-btn--dark" href="#hm-contact" data-hm-os="mac" rel="noopener">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.1-1.7-2.9-1.9-3.5-1.9-1.5-.2-2.9.9-3.7.9-.8 0-1.9-.9-3.2-.8-1.6 0-3.1 1-4 2.4-1.7 3-.4 7.4 1.2 9.8.8 1.2 1.8 2.5 3 2.4 1.2 0 1.7-.8 3.1-.8 1.5 0 1.9.8 3.2.8 1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.5-1-2.5-3.9zM14 5.4c.7-.8 1.1-1.9 1-3-1 0-2.1.7-2.8 1.5-.6.7-1.2 1.8-1 2.9 1 .1 2.1-.6 2.8-1.4z" />
                </svg>
                {" "}
                <span>
                  Tải cho macOS
                </span>
              </a>
              <a className="hm-btn hm-btn--ghost" href="#hm-contact" data-hm-os="win" rel="noopener">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M3 5.1 10.4 4v7.2H3zM11.3 3.9 21 2.5v8.7h-9.7zM3 12.1h7.4v7.2L3 18.2zM11.3 12.1H21v8.6l-9.7-1.4z" />
                </svg>
                {" "}
                <span>
                  Tải cho Windows
                </span>
              </a>
            </div>
            {" "}
            <p className="hm-app__note">
              Windows 10, 11 · macOS chip Apple và Intel
            </p>
            {" "}
            <p className="hm-app__mobile">
              Phần mềm dành cho máy tính. Bạn mở trang này trên máy tính để tải về.
            </p>
            {" "}
            <a className="hm-link hm-app__more" href="#hm-app" rel="noopener">
              <span>
                Xem giới thiệu phần mềm
              </span>
              {" "}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
          </div>
          {" "}
          <div className="hm-app__media">
            <div className="hm-app__glow" aria-hidden="true" />
            {" "}
            <div className="hm-app__laptop">
              <a className="hm-app__screen" href="#hm-contact" rel="noopener" aria-label="Xem giới thiệu phần mềm Quốc Tùng Digital">
                <img src="/home/assets/2c0dc67d29ca.svg" width="2200" height="1376" alt="Giao diện phần mềm quản lý mẫu" loading="lazy" decoding="async" />
              </a>
              {" "}
              <div className="hm-app__base" aria-hidden="true" />
            </div>
            {" "}
            <div className="hm-app__float hm-app__float--due" aria-hidden="true">
              <span className="hm-app__dot is-amber">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="13" r="8" />
                  <path d="M12 9v4l2.5 2.5" />
                </svg>
              </span>
              {" "}
              <span className="hm-app__ft">
                <b>
                  Tên miền còn 7 ngày
                </b>
                <small>
                  Nhắc gia hạn tự động
                </small>
              </span>
              {" "}
              <span className="hm-app__tag">
                Gia hạn
              </span>
            </div>
            {" "}
            <div className="hm-app__float hm-app__float--tk" aria-hidden="true">
              <span className="hm-app__dot is-green">
                <svg viewBox="0 0 24 24">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
              </span>
              {" "}
              <span className="hm-app__ft">
                <b>
                  Kỹ thuật đã trả lời
                </b>
                <small>
                  Yêu cầu #1024 · vừa xong
                </small>
              </span>
            </div>
            {" "}
            <div className="hm-app__chat" aria-hidden="true">
              <div className="hm-app__chat-h">
                <span className="hm-app__bot">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 3.5l1.9 5 5 1.9-5 1.9-1.9 5-1.9-5-5-1.9 5-1.9z" />
                    <path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
                  </svg>
                </span>
                {" "}
                <span>
                  <b>
                    Trợ lý tài khoản
                  </b>
                  <small>
                    <i />
                    Đang trực tuyến
                  </small>
                </span>
              </div>
              {" "}
              <p className="hm-app__q">
                Dịch vụ nào của tôi sắp hết hạn?
              </p>
              {" "}
              <div className="hm-app__a">
                <p>
                  {"Bạn có "}
                  <b>
                    2 dịch vụ
                  </b>
                  {" cần chú ý:"}
                </p>
                {" "}
                <div className="hm-app__rows">
                  <span>
                    <em>
                      website-mau.example · tên miền
                    </em>
                    <strong className="is-amber">
                      7 ngày
                    </strong>
                  </span>
                  {" "}
                  <span>
                    <em>
                      {"Hosting 5GB & SSL"}
                    </em>
                    <strong className="is-blue">
                      30 ngày
                    </strong>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}
