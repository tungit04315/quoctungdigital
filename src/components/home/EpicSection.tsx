export default function EpicSection() {
  return (
      <section className="hm-epic" id="hm-epic" data-hm-dot="Hành trình">
        <div className="hm-epic__pin">
          <div className="hm-epic__sky" aria-hidden="true" />
          {" "}
          <div className="hm-epic__beam" aria-hidden="true" />
          {" "}
          <canvas className="hm-epic__canvas" id="hm-epic-canvas" data-logo="/home/assets/1e14abc25587.svg" aria-hidden="true" />
          {" "}
          <div className="hm-epic__ground" aria-hidden="true" />
          {" "}
          <div className="hm-epic__dust" aria-hidden="true" />
          {" "}
          <div className="hm-epic__word" aria-hidden="true" style={{ "top": "230.3px" } as React.CSSProperties}>
            <span className="hm-brand">
              Quốc Tùng Digital
            </span>
          </div>
          {" "}
          {" "}
          <div className="hm-epic__touch" data-hm-touch="" aria-hidden="true" style={{ "--cx": "496.0px", "--rw": "52.3px", "--ft": "193.0px", "--fh": "373.0px" } as React.CSSProperties}>
            <span className="hm-epic__spark is-a">
              <i />
              <b>
                Thiết kế Website
              </b>
            </span>
            <span className="hm-epic__spark is-b">
              <i />
              <b>
                Chuẩn SEO
              </b>
            </span>
            <span className="hm-epic__spark is-c">
              <i />
              <b>
                Trợ lý AI
              </b>
            </span>
            <span className="hm-epic__spark is-d">
              <i />
              <b>
                Hosting tốc độ cao
              </b>
            </span>
            <span className="hm-epic__spark is-e">
              <i />
              <b>
                Thiết kế Logo
              </b>
            </span>
            <span className="hm-epic__spark is-f">
              <i />
              <b>
                Chăm sóc Website
              </b>
            </span>
          </div>
          {" "}
          <div className="hm-epic__content hm-wrap">
            <div className="hm-epic__side hm-epic__side--l">
              <p className="hm-epic__title">
                <span>
                  Thật từ tư vấn
                </span>
                {" "}
                <span>
                  Chuẩn từ thiết kế
                </span>
              </p>
            </div>
            {" "}
            <div className="hm-epic__side hm-epic__side--r">
              <p className="hm-epic__title">
                <span>
                  Tận tâm hỗ trợ
                </span>
                {" "}
                <span>
                  Chân thành đồng hành
                </span>
              </p>
            </div>
          </div>
          {" "}
          <div className="hm-epic__cta">
            <a className="hm-btn hm-btn--dark" href="#hm-services" data-hm-magnetic="">
              <span>
                Đặt thiết kế
              </span>
              {" "}
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M7 17L17 7M9 7h8v8" />
              </svg>
            </a>
          </div>
        </div>
      </section>
  );
}
