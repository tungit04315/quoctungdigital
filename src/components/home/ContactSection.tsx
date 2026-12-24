import { SITE } from "@/lib/config";

export default function ContactSection() {
  return (
      <section className="hm-contact" id="hm-contact" data-hm-dot="Liên hệ">
        <div className="hm-wrap">
          <div className="hm-contact__panel" data-hm-panel-in="">
            <div className="hm-contact__fx" aria-hidden="true">
              <span className="hm-contact__blob hm-contact__blob--a" />
              {" "}
              <span className="hm-contact__blob hm-contact__blob--b" />
              {" "}
              <span className="hm-contact__blob hm-contact__blob--c" />
              {" "}
              <span className="hm-contact__spot" />
              {" "}
              <div className="hm-contact__marquee">
                <div className="hm-contact__marquee-track">
                  <span>
                    {"Dịch vụ thiết kế website chuyên nghiệp, chuẩn SEO tại "}
                    <span className="hm-brand">
                      Quốc Tùng Digital
                    </span>
                    {" "}
                    <i>
                      ✦
                    </i>
                    {" Thiết kế logo "}
                    <i>
                      ✦
                    </i>
                    {" Thiết kế hồ sơ năng lực "}
                    <i>
                      ✦
                    </i>
                    {" Chăm sóc Website "}
                    <i>
                      ✦
                    </i>
                  </span>
                  {" "}
                  <span>
                    {"Dịch vụ thiết kế website chuyên nghiệp, chuẩn SEO tại "}
                    <span className="hm-brand">
                      Quốc Tùng Digital
                    </span>
                    {" "}
                    <i>
                      ✦
                    </i>
                    {" Thiết kế logo "}
                    <i>
                      ✦
                    </i>
                    {" Thiết kế hồ sơ năng lực "}
                    <i>
                      ✦
                    </i>
                    {" Chăm sóc Website "}
                    <i>
                      ✦
                    </i>
                  </span>
                </div>
              </div>
            </div>
            {" "}
            <div className="hm-contact__grid">
              <div className="hm-contact__intro">
                <span className="hm-kicker">
                  Liên hệ
                </span>
                {" "}
                <h2 className="hm-title hm-title--xl" data-hm-split="">
                  Đăng
                  {" "}
                  ký
                  {" "}
                  thiết
                  {" "}
                  kế
                  {" "}
                  ngay !
                </h2>
                {" "}
                <div className="hm-advisor">
                  <figure className="hm-advisor__img">
                    <span className="hm-advisor__ring" aria-hidden="true" />
                    <img src="/home/assets/0b4ee8c6e70f.svg" alt="Quốc Tùng Digital" loading="lazy" />
                  </figure>
                  {" "}
                  <div className="hm-advisor__text">
                    <p>
                      Bạn cần tư vấn?
                      <br />
                      {" Vui lòng liên hệ với chúng tôi ngay!"}
                    </p>
                    {" "}
                    <a className="hm-advisor__call" href={`tel:${SITE.phone}`}>
                      <svg viewBox="0 0 24 24" aria-hidden="true">
                        <path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" />
                      </svg>
                      {" "}
                      <span>
                        {SITE.phoneDisplay}
                      </span>
                    </a>
                  </div>
                </div>
                {" "}
                <div className="hm-contact__quick">
                  <a href="#hm-contact" rel="noopener">
                    <img src="/home/assets/93e9b331e99d.webp" alt="Zalo" loading="lazy" />
                    {" "}
                    <span>
                      Zalo
                    </span>
                  </a>
                  {" "}
                  <a href={`mailto:${SITE.email}`}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M4 6h16v12H4z" />
                      <path d="M4 7l8 6 8-6" />
                    </svg>
                    {" "}
                    <span>
                      {SITE.email}
                    </span>
                  </a>
                </div>
              </div>
              {" "}
              <div className="hm-contact__formwrap">
                <span className="hm-contact__ring" aria-hidden="true">
                  <i />
                </span>
                {" "}
                <form className="hm-form" noValidate method="post" action="/api/lien-he" data-hm-form="">
                  <div className="hm-field">
                    <input type="text" id="name-newsletter" name="name" placeholder=" " required />
                    {" "}
                    <label htmlFor="name-newsletter">
                      Họ tên
                    </label>
                    {" "}
                    <small>
                      Vui lòng nhập họ và tên
                    </small>
                  </div>
                  {" "}
                  <div className="hm-field">
                    <input type="tel" id="phone-newsletter" name="phone" placeholder=" " inputMode="numeric" pattern="[0-9 .+]{8,15}" required />
                    {" "}
                    <label htmlFor="phone-newsletter">
                      Số điện thoại / Zalo
                    </label>
                    {" "}
                    <small>
                      Vui lòng nhập số điện thoại
                    </small>
                  </div>
                  {" "}
                  <div className="hm-field hm-field--select">
                    <select id="require-newsletter" name="require" data-hm-need="">
                      <option value="0">
                        Bạn cần tư vấn về
                      </option>
                      {" "}
                      <option value="Thiết kế website">
                        Thiết kế website
                      </option>
                      {" "}
                      <option value="Quản trị Website">
                        Quản trị Website
                      </option>
                      {" "}
                      <option value="Thiết kế Logo ">
                        {"Thiết kế Logo "}
                      </option>
                      {" "}
                      <option value="Thiết kế Hồ Sơ Năng Lực">
                        Thiết kế Hồ Sơ Năng Lực
                      </option>
                    </select>
                    {" "}
                    <small>
                      Vui lòng chọn nhu cầu tư vấn
                    </small>
                  </div>
                  {" "}
                  {" "}
                  {" "}
                  <button type="submit" className="hm-btn hm-btn--accent hm-form__submit" data-hm-magnetic="">
                    <span>
                      Đăng ký ngay
                    </span>
                    {" "}
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 17L17 7M9 7h8v8" />
                    </svg>
                  </button>
                  {" "}
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}
