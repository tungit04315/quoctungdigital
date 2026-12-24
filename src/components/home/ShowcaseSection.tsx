export default function ShowcaseSection() {
  return (
      <section className="hm-showcase" id="hm-showcase" data-hm-dot="Hoạt động">
        <div className="hm-wrap hm-head hm-head--split">
          <div>
            <span className="hm-kicker">
              Dấu ấn Quốc Tùng Digital
            </span>
            {" "}
            <h2 className="hm-title" data-hm-split="">
              Hoạt
              {" "}
              động
              {" "}
              nổi
              {" "}
              bật
            </h2>
          </div>
          {" "}
          <div className="hm-railnav">
            <button type="button" className="hm-railnav__btn" data-hm-rail-go="-1" aria-label="Xem hoạt động trước">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
            </button>
            {" "}
            <button type="button" className="hm-railnav__btn" data-hm-rail-go="1" aria-label="Xem hoạt động tiếp theo">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>
        {" "}
        <div className="hm-rail" data-hm-rail="">
          <div className="hm-rail__track">
            <a className="hm-shot" href="#hm-contact" title="Đối tác mẫu 01" draggable="false">
              <figure className="hm-shot__img">
                <img src="/home/assets/d61de3bd1c98.svg" alt="Hình ảnh đối tác mẫu 01" loading="lazy" decoding="async" draggable="false" />
              </figure>
              {" "}
              <span className="hm-shot__name">
                Đối tác mẫu 01
              </span>
            </a>
            {" "}
            <a className="hm-shot" href="#hm-feedback" title="Khách hàng doanh nghiệp mẫu 02" draggable="false">
              <figure className="hm-shot__img">
                <img src="/home/assets/356391332f29.svg" alt="Hình ảnh đối tác mẫu 02" loading="lazy" decoding="async" draggable="false" />
              </figure>
              {" "}
              <span className="hm-shot__name">
                Khách hàng doanh nghiệp mẫu 02
              </span>
            </a>
            {" "}
            <a className="hm-shot" href="#hm-contact" title="Thương hiệu ô tô mẫu 03" draggable="false">
              <figure className="hm-shot__img">
                <img src="/home/assets/faadfa3cea99.svg" alt="Hình ảnh đối tác mẫu 03" loading="lazy" decoding="async" draggable="false" />
              </figure>
              {" "}
              <span className="hm-shot__name">
                Thương hiệu ô tô mẫu 03
              </span>
            </a>
            {" "}
            <a className="hm-shot" href="#hm-contact" title="Thương hiệu mỹ phẩm mẫu 04" draggable="false">
              <figure className="hm-shot__img">
                <img src="/home/assets/ae7724d86fc8.svg" alt="Hình ảnh đối tác mẫu 04" loading="lazy" decoding="async" draggable="false" />
              </figure>
              {" "}
              <span className="hm-shot__name">
                Thương hiệu mỹ phẩm mẫu 04
              </span>
            </a>
            {" "}
            <a className="hm-shot" href="#hm-contact" title={"NGÔ LƯ GOLD & DIAMOND"} draggable="false">
              <figure className="hm-shot__img">
                <img src="/home/assets/77dea66f1eb4.svg" alt="Hình ảnh đối tác mẫu 05" loading="lazy" decoding="async" draggable="false" />
              </figure>
              {" "}
              <span className="hm-shot__name">
                {"NGÔ LƯ GOLD & DIAMOND"}
              </span>
            </a>
            {" "}
            <a className="hm-shot" href="#hm-projects" title="Dự án sản phẩm cao cấp mẫu 06" draggable="false">
              <figure className="hm-shot__img">
                <img src="/home/assets/5e4343517c1e.svg" alt="Hình ảnh đối tác mẫu 06" loading="lazy" decoding="async" draggable="false" />
              </figure>
              {" "}
              <span className="hm-shot__name">
                Dự án sản phẩm cao cấp mẫu 06
              </span>
            </a>
            {" "}
            <a className="hm-shot" href="#hm-services" title="Đối tác thiết kế mẫu 07" draggable="false">
              <figure className="hm-shot__img">
                <img src="/home/assets/071d24d99922.svg" alt="Hình ảnh đối tác mẫu 07" loading="lazy" decoding="async" draggable="false" />
              </figure>
              {" "}
              <span className="hm-shot__name">
                Đối tác thiết kế mẫu 07
              </span>
            </a>
          </div>
        </div>
      </section>
  );
}
