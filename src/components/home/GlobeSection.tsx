export default function GlobeSection() {
  return (
      <section className="hm-globe" id="hm-globe" data-hm-dot="Toàn cầu">
        <div className="hm-globe__pin">
          <div className="hm-wrap hm-globe__grid">
            <div className="hm-globe__text">
              <span className="hm-kicker">
                Đối tác toàn cầu
              </span>
              {" "}
              <h2 className="hm-title" data-hm-split="">
                Đồng
                {" "}
                hành
                {" "}
                cùng
                {" "}
                khách
                {" "}
                hàng
                {" "}
                khắp
                {" "}
                thế
                {" "}
                giới
              </h2>
              {" "}
              <p className="hm-globe__lead">
                Từ Việt Nam, QUỐC TÙNG DIGITAL đã hợp tác cùng doanh nghiệp tại nhiều quốc gia trên thế giới.
              </p>
              {" "}
              <ol className="hm-globe__list">
                <li className="is-origin is-on">
                  <i />
                  <span>
                    Việt Nam
                  </span>
                  <em>
                    Trụ sở
                  </em>
                </li>
                {" "}
                <li data-hm-place="0" className="">
                  <i />
                  <span>
                    Singapore
                  </span>
                  <em>
                    01
                  </em>
                </li>
                {" "}
                <li data-hm-place="1" className="">
                  <i />
                  <span>
                    Ấn Độ
                  </span>
                  <em>
                    02
                  </em>
                </li>
                {" "}
                <li data-hm-place="2" className="">
                  <i />
                  <span>
                    Na Uy
                  </span>
                  <em>
                    03
                  </em>
                </li>
                {" "}
                <li data-hm-place="3" className="">
                  <i />
                  <span>
                    Đức
                  </span>
                  <em>
                    04
                  </em>
                </li>
                {" "}
                <li data-hm-place="4" className="">
                  <i />
                  <span>
                    Trung Quốc
                  </span>
                  <em>
                    05
                  </em>
                </li>
                {" "}
                <li data-hm-place="5" className="">
                  <i />
                  <span>
                    Đài Loan
                  </span>
                  <em>
                    06
                  </em>
                </li>
                {" "}
                <li data-hm-place="6" className="">
                  <i />
                  <span>
                    Hàn Quốc
                  </span>
                  <em>
                    07
                  </em>
                </li>
                {" "}
                <li data-hm-place="7" className="">
                  <i />
                  <span>
                    Nhật Bản
                  </span>
                  <em>
                    08
                  </em>
                </li>
                {" "}
                <li data-hm-place="8" className="">
                  <i />
                  <span>
                    New Zealand
                  </span>
                  <em>
                    09
                  </em>
                </li>
                {" "}
                <li data-hm-place="9" className="">
                  <i />
                  <span>
                    Hoa Kỳ
                  </span>
                  <em>
                    10
                  </em>
                </li>
                {" "}
                <li data-hm-place="10" className="">
                  <i />
                  <span>
                    Canada
                  </span>
                  <em>
                    11
                  </em>
                </li>
              </ol>
            </div>
            {" "}
            <div className="hm-globe__stage">
              <div className="hm-globe__halo" aria-hidden="true" />
              {" "}
              <div className="hm-globe__hint" aria-hidden="true">
                <span className="hm-globe__mouse">
                  <i />
                </span>
                {" "}
                <span className="hm-globe__chev">
                  <svg viewBox="0 0 24 24">
                    <path d="M7 10l5 5 5-5" />
                  </svg>
                </span>
                {" "}
                <span>
                  Cuộn xuống để xem hành trình
                </span>
              </div>
              {" "}
              <canvas className="hm-globe__canvas" id="hm-globe-canvas" data-places={"[{\"name\":\"Singapore\",\"lat\":1.35,\"lon\":103.82},{\"name\":\"Ấn Độ\",\"lat\":28.61,\"lon\":77.21},{\"name\":\"Na Uy\",\"lat\":59.91,\"lon\":10.75},{\"name\":\"Đức\",\"lat\":52.52,\"lon\":13.4},{\"name\":\"Trung Quốc\",\"lat\":31.23,\"lon\":121.47},{\"name\":\"Đài Loan\",\"lat\":25.03,\"lon\":121.57},{\"name\":\"Hàn Quốc\",\"lat\":37.57,\"lon\":126.98},{\"name\":\"Nhật Bản\",\"lat\":35.68,\"lon\":139.69},{\"name\":\"New Zealand\",\"lat\":-36.85,\"lon\":174.76},{\"name\":\"Hoa Kỳ\",\"lat\":34.05,\"lon\":-118.24},{\"name\":\"Canada\",\"lat\":43.65,\"lon\":-79.38}]"} aria-hidden="true" />
              {" "}
              <div className="hm-globe__labels" aria-hidden="true">
                <span className="hm-globe__tag hm-globe__hq" data-hm-tag="-1">
                  <span className="hm-globe__hq-logo is-mark">
                    <img src="/home/assets/ef56c10e7834.svg" alt="Biểu trưng Quốc Tùng Digital" />
                  </span>
                  {" "}
                  <span className="hm-globe__hq-text">
                    <em>
                      Trụ sở
                    </em>
                    <strong>
                      Việt Nam
                    </strong>
                  </span>
                </span>
                {" "}
                <span className="hm-globe__tag" data-hm-tag="0">
                  Singapore
                </span>
                {" "}
                <span className="hm-globe__tag" data-hm-tag="1">
                  Ấn Độ
                </span>
                {" "}
                <span className="hm-globe__tag" data-hm-tag="2">
                  Na Uy
                </span>
                {" "}
                <span className="hm-globe__tag" data-hm-tag="3">
                  Đức
                </span>
                {" "}
                <span className="hm-globe__tag is-show" data-hm-tag="4">
                  Trung Quốc
                </span>
                {" "}
                <span className="hm-globe__tag is-show" data-hm-tag="5">
                  Đài Loan
                </span>
                {" "}
                <span className="hm-globe__tag is-show" data-hm-tag="6">
                  Hàn Quốc
                </span>
                {" "}
                <span className="hm-globe__tag is-show" data-hm-tag="7">
                  Nhật Bản
                </span>
                {" "}
                <span className="hm-globe__tag is-show" data-hm-tag="8">
                  New Zealand
                </span>
                {" "}
                <span className="hm-globe__tag is-show" data-hm-tag="9">
                  Hoa Kỳ
                </span>
                {" "}
                <span className="hm-globe__tag is-show" data-hm-tag="10">
                  Canada
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
  );
}
