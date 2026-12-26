export default function HeroSection() {
  return (
      <section className="hm-hero" id="hm-hero" data-hm-dot="Mở đầu">
        <div className="hm-hero__stage" aria-hidden="true">
          <div className="hm-hero__grid" />
          <div className="qt-halo" />
          <div className="qt-glow" />
          {" "}
          <div className="hm-hero__halo" />
          {" "}
          <div className="hm-hero__floor" data-hm-floor="" data-shape="01" />
          {" "}
          <canvas className="hm-hero__canvas" id="hm-sphere" data-logo="/home/assets/1e14abc25587.svg" />
          {" "}
          <div className="hm-shape" data-hm-shape="" style={{  } as React.CSSProperties}>
            <span className="hm-shape__dot" />
            {" "}
            <span className="hm-shape__num" data-hm-shape-num="">
              01
            </span>
            {" "}
            <span className="hm-shape__sep" />
            {" "}
            <span className="hm-shape__label" data-hm-shape-label="">
              Quốc Tùng Digital
            </span>
          </div>
        </div>
        {" "}
        <svg className="qt-line" viewBox="0 0 300 24" preserveAspectRatio="none" aria-hidden="true">
          <path pathLength="1" d="M4 17C70 6 190 3 296 11" />
        </svg>
        <div className="hm-hero__content hm-wrap">
          <div className="hm-hero__left">
            <span className="hm-eyebrow" data-hm-in="">
              <i />
              <span className="hm-brand-wrap">
                QUỐC TÙNG DIGITAL
              </span>
            </span>
            {" "}
            <h2 className="hm-hero__title">
              <span className="hm-hero__title-1" data-hm-split="">
                Chuẩn
                {" "}
                SEO ,
                {" "}
                UX-UI
              </span>
              {" "}
              <span className="hm-hero__title-2">
                <span className="hm-split-line hm-rot-line">
                  <span className="hm-split-inner">
                    <span className="hm-rot" data-hm-rot={"[\"Tỉ mỉ\",\"Sáng tạo\",\"Chuẩn SEO\"]"}>
                      Tỉ mỉ
                    </span>
                  </span>
                </span>
                {" "}
                <span className="hm-split-line hm-rot-line">
                  <span className="hm-split-inner">
                    <em className="hm-rot-amp">
                      {"&"}
                    </em>
                    <span className="hm-rot hm-rot--b" data-hm-rot={"[\"trách nhiệm\",\"tận tâm\",\"hiệu quả\"]"}>
                      trách nhiệm
                    </span>
                  </span>
                </span>
              </span>
            </h2>
            {" "}
            <div className="hm-hero__actions" data-hm-in="">
              <a className="hm-btn hm-btn--dark" href="#hm-services" rel="noopener" data-hm-magnetic="">
                <span>
                  Đặt thiết kế
                </span>
                {" "}
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M7 17L17 7M9 7h8v8" />
                </svg>
              </a>
              {" "}
              <a className="hm-btn hm-btn--ghost hm-btn--zalo" href="#hm-contact" rel="noopener" data-hm-magnetic="">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M12 4c4.97 0 9 3.36 9 7.5S16.97 19 12 19c-1.1 0-2.15-.16-3.12-.46L4 20l1.4-3.6C4.5 15.04 3 13.3 3 11.5 3 7.36 7.03 4 12 4z" />
                </svg>
                {" "}
                <span>
                  Trò chuyện với chúng tôi
                </span>
              </a>
              {" "}
              <a className="hm-btn hm-btn--ghost hm-btn--ai" href="#hm-contact" rel="noopener" data-hm-magnetic="">
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 5h16v11H9l-5 4z" />
                  <path d="M9 10.5h.01M12 10.5h.01M15 10.5h.01" />
                </svg>
                {" "}
                <span>
                  Trợ lý AI
                </span>
              </a>
            </div>
          </div>
          {" "}
          <div className="hm-hero__right" data-hm-in="">
            <p className="hm-hero__lead">
              Thiết kế riêng - Tỉ Mỉ - Dịch vụ chất lượng cao - Hỗ trợ tận tình
            </p>
            {" "}
            <div className="hm-chips">
              <a className="hm-chip" href="#hm-services">
                <span className="hm-brand-wrap">
                  {"Dịch vụ thiết kế website chuyên nghiệp, chuẩn SEO tại "}
                  <span className="hm-brand">
                    Quốc Tùng Digital
                  </span>
                </span>
              </a>
              {" "}
              <a className="hm-chip" href="#hm-services">
                Thiết kế logo
              </a>
              {" "}
              <a className="hm-chip" href="#hm-services">
                Thiết kế hồ sơ năng lực
              </a>
              {" "}
              <a className="hm-chip" href="#hm-contact">
                Chăm sóc Website
              </a>
            </div>
          </div>
        </div>
        {" "}
      </section>
  );
}
