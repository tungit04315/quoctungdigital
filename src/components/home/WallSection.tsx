/* eslint-disable @next/next/no-img-element -- ảnh lấy từ CMS / Cloudinary đã tối ưu sẵn */
import ProjectsSection from "./ProjectsSection";
import { byClass, findAll, textOf } from "@/lib/cms/tree";

export interface WallItem { title: string; image: string; href: string }

/** Hai hàng thẻ dự án; mỗi hàng lặp đôi để trôi liền mạch. */
export function wallRows(items: WallItem[]) {
  if (!items.length) return [];
  // Mỗi nửa hàng cần ít nhất 8 thẻ để phủ kín màn hình rộng.
  const size = Math.max(8, items.length);
  return [0, Math.ceil(items.length / 2)].map((start) => (
    <div className="qt-wall__row" key={start}>
      {Array.from({ length: size * 2 }, (_, i) => {
        const p = items[(start + i) % items.length];
        const copy = i >= items.length;
        return (
          <a className="qt-wall__card" href={p.href} key={i} aria-hidden={copy || undefined} tabIndex={copy ? -1 : undefined}>
            {p.image ? <img src={p.image} alt="" loading="lazy" decoding="async" /> : null}
            <span>{p.title}</span>
          </a>
        );
      })}
    </div>
  ));
}

/** Nội dung mẫu lấy từ khối Dự án, dùng khi chưa nhập dự án trong trang quản trị. */
const samples = (): WallItem[] =>
  byClass(ProjectsSection(), "hm-proj").map((p) => ({
    title: textOf(byClass(p, "hm-proj__name")[0]).trim(),
    image: (findAll(p.props.children, (e) => e.type === "img")[0]?.props.src as string | undefined) ?? "",
    href: "#hm-projects",
  })).filter((p) => p.title && p.image); // bỏ thẻ "Xem tất cả" không phải dự án

export default function WallSection() {
  return (
    <section className="qt-wall" id="qt-wall" data-hm-theme="dark" aria-label="Dải dự án">
      <h2 className="qt-wall__title">Website chúng tôi đã làm</h2>
      <div className="qt-wall__tilt">{wallRows(samples())}</div>
    </section>
  );
}
