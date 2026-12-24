import type { Service } from "@/lib/cms/services";

const BRAND = "Quốc Tùng Digital";
const num = (n: number) => String(n).padStart(2, "0");

/** Giữ kiểu chữ riêng cho tên thương hiệu như giao diện gốc. */
const withBrand = (text: string) =>
  text.split(BRAND).flatMap((part, i) => (i ? [<span className="hm-brand" key={i}>{BRAND}</span>, part] : [part]));

export default function ServicesSection({ services }: { services: Pick<Service, "title" | "desc" | "image">[] }) {
  if (!services.length) return null;
  return (
      <section className="hm-services" id="hm-services" data-hm-dot="Dịch vụ">
        <div className="hm-wrap hm-head hm-head--split">
          <div>
            <span className="hm-kicker">
              Chúng tôi cung cấp
            </span>
            {" "}
            <h2 className="hm-title" data-hm-split="">
              Dịch
              {" "}
              vụ
            </h2>
          </div>
          {" "}
          <a className="hm-link" href="#hm-contact" data-hm-magnetic="">
            <span>
              Xem tất cả
            </span>
            {" "}
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </a>
        </div>
        {" "}
        <div className="hm-wrap hm-stack">
          {services.map((s, i) => (
            <article className="hm-stack__item" key={i} style={{ "--i": String(i) } as React.CSSProperties}>
              <a className="hm-svc" href="#hm-contact" title={s.title}>
                <div className="hm-svc__body">
                  <span className="hm-svc__num">{`${num(i + 1)} / ${num(services.length)}`}</span>
                  {" "}
                  <h3 className="hm-svc__name">{withBrand(s.title)}</h3>
                  {" "}
                  <p className="hm-svc__desc">{withBrand(s.desc)}</p>
                  {" "}
                  <span className="hm-svc__more">
                    {" Xem chi tiết "}
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d="M7 17L17 7M9 7h8v8" />
                    </svg>
                  </span>
                </div>
                {" "}
                <div className="hm-svc__art">
                  <div className="hm-svc__orb" />
                  {" "}
                  {s.image && <img src={s.image} alt={s.title} loading="lazy" decoding="async" />}
                </div>
              </a>
            </article>
          ))}
        </div>
      </section>
  );
}
