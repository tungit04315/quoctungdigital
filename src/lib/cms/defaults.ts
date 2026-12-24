// "Nhập dữ liệu mẫu": đọc nội dung đang có sẵn trong giao diện thành bản ghi để sửa tiếp.
import { isValidElement, type ReactNode } from "react";
import { SECTIONS } from "@/components/home/blocks";
import type { Row } from "./schema";
import { byClass, findAll, textOf, type El } from "./tree";

const txt = (n: ReactNode, cls: string) => textOf(byClass(n, cls)[0]).trim();
const tag = (n: ReactNode, t: string) => findAll(n, (e) => e.type === t);
const src = (n: ReactNode) => (tag(n, "img")[0]?.props.src as string | undefined) ?? "";
const kids = (e: El) => (Array.isArray(e.props.children) ? e.props.children : [e.props.children]).filter(isValidElement) as El[];
const make = (prefix: string, i: number, data: object) => ({ id: `${prefix}${String(i + 1).padStart(2, "0")}`, sort: (i + 1) * 10, active: true, ...data }) as Row;
const unique = <T>(list: T[], key: (x: T) => string) => [...new Map(list.map((x) => [key(x), x])).values()];
const iso = (d: string) => (d.includes("/") ? d.split("/").reverse().join("-") : "");

function images(section: string, cls: string, prefix: string, name: (e: El, i: number) => string, extra: (e: El) => object = () => ({})) {
  const all = byClass(SECTIONS[section](), cls);
  return (section === "partners" ? all : unique(all, (e) => src(e))).map((e, i) => make(prefix, i, { name: name(e, i), image: src(e), ...extra(e) }));
}

function menu(): Row[] {
  const tree = SECTIONS.header();
  const headerLabels = new Set(byClass(tree, "hm-nav-top").map((a) => textOf(a).trim()));
  const subs = new Map(byClass(tree, "hm-menu__sub").map((ul) => [ul.props.id as string, tag(ul, "a")]));
  const rows: Row[] = [];
  byClass(tree, "hm-menu__item").forEach((li, i) => {
    const a = tag(li, "a")[0];
    const label = txt(li, "hm-menu__label");
    const parent = make("m", i, { label, href: a.props.href, parent: "", inHeader: headerLabels.has(label) });
    rows.push(parent);
    // Mục có trên thanh đầu trang: lấy đúng danh sách xổ xuống ở đó.
    const drop = byClass(tree, "hm-nav-item").find((n) => textOf(byClass(n, "hm-nav-top")[0]).trim() === label);
    (drop ? byClass(drop, "hm-nav-sub") : subs.get(li.props["data-hm-sub"]) ?? []).forEach((s, j) =>
      rows.push({ id: `${parent.id}-${j + 1}`, sort: (j + 1) * 10, active: true, label: textOf(s).trim(), href: s.props.href, parent: parent.id, inHeader: false }));
  });
  return rows;
}

function packages() {
  const tree = SECTIONS.packages();
  const groups = byClass(tree, "hm-tabs__btn").map((b, i) => make("g", i, { name: textOf(b).trim() }));
  const rows: Row[] = [];
  byClass(tree, "hm-tabpanel").forEach((panel, g) =>
    byClass(panel, "hm-plan").forEach((plan) => {
      const lines = kids(byClass(plan, "hm-plan__desc")[0]);
      const isPrice = (p: El) => tag(p, "strong").length > 0;
      rows.push(make("p", rows.length, {
        group: groups[g].id, name: txt(plan, "hm-plan__name"), image: src(byClass(plan, "hm-plan__img")[0]),
        features: lines.filter((p) => !isPrice(p)).map((p) => textOf(p).trim()).filter(Boolean).join("\n"),
        price: lines.filter(isPrice).map((p) => textOf(p).trim())[0] ?? "",
      }));
    }));
  return { packageGroups: groups, packages: rows };
}

function news() {
  const tree = SECTIONS.news();
  const cats = byClass(tree, "hm-tabs__btn").slice(1).map((b, i) => make("c", i, { name: textOf(b).trim() }));
  const [latest, ...panels] = byClass(tree, "hm-tabpanel");
  const found = [latest, ...panels].flatMap((panel, i) => byClass(panel, "hm-post").map((p) => ({ p, cat: cats[i - 1]?.id })));
  const posts = found.map(({ p, cat }) => {
    const [name, date = ""] = txt(p, "hm-post__meta").split("·").map((x) => x.trim());
    return { title: txt(p, "hm-post__title"), category: cat ?? cats.find((c) => c.name === name)?.id ?? "", date: iso(date), desc: txt(p, "hm-post__desc"), image: src(p) };
  });
  // Bài ở tab "Mới nhất" lặp lại trong tab danh mục: giữ bản có danh mục (xuất hiện sau).
  return { newsCategories: cats, posts: unique(posts, (p) => p.title).map((p, i) => make("n", i, p)) };
}

export function defaultRows(slug: string): Row[] {
  switch (slug) {
    case "menu": return menu();
    case "services": return byClass(SECTIONS.services(), "hm-stack__item").map((e, i) =>
      make("s", i, { title: txt(e, "hm-svc__name"), desc: txt(e, "hm-svc__desc"), image: src(e) }));
    case "projects": return byClass(SECTIONS.projects(), "hm-proj").map((e, i) =>
      make("d", i, { title: txt(e, "hm-proj__name"), desc: txt(e, "hm-proj__desc"), image: src(e) }));
    case "showcase": return images("showcase", "hm-shot", "h", (e) => txt(e, "hm-shot__name"));
    case "customers": return images("customers", "hm-moment", "k", (e) => textOf(tag(e, "strong")[0]).trim(), (e) => ({ note: textOf(tag(e, "em")[0]).trim() }));
    case "feedback": return images("feedback", "hm-chat", "f", (_, i) => `Đánh giá ${i + 1}`);
    case "partners": return images("partners", "hm-logo", "l", (e) => e.props.title ?? tag(e, "img")[0]?.props.alt ?? "Đối tác");
    case "packageGroups": case "packages": return packages()[slug];
    case "newsCategories": case "posts": return news()[slug];
    default: return [];
  }
}
