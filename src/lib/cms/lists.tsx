// Ghép dữ liệu CMS vào giao diện: phần tử có sẵn trong khối được dùng làm khuôn cho từng bản ghi.
import { cloneElement, isValidElement, type ReactNode } from "react";
import { wallRows } from "@/components/home/WallSection";
import type { Row } from "./schema";
import { byClass, edit, findAll, has, replaceItems, withChildren, type El } from "./tree";

type Lists = Record<string, Row[]>;
const BRAND = "Quốc Tùng Digital";
const brand = (t: string): ReactNode => t.split(BRAND).flatMap((p, i) => (i ? [<span className="hm-brand" key={i}>{BRAND}</span>, p] : [p]));
const pad = (n: number) => String(n).padStart(2, "0");
const s = (r: Row, k: string) => String(r[k] ?? "");

const setText = (node: ReactNode, cls: string, value: string) => edit(node, (e) => has(e, cls), (e) => withChildren(e, brand(value)));
const setImg = (node: ReactNode, src: string, alt: string) => edit(node, (e) => e.type === "img", (e) => (src ? cloneElement(e, { src, alt }) : null));
const link = (node: ReactNode, href: string, title: string) => edit(node, (e) => e.type === "a", (e) => cloneElement(e, { href, title }));

/** Danh sách đơn giản: mỗi bản ghi mượn một khuôn (xoay vòng để giữ kiểu xen kẽ). */
function repeat(tree: ReactNode, cls: string, rows: Row[], bind: (tpl: El, r: Row, i: number) => ReactNode, split = false) {
  return replaceItems(tree, (e) => has(e, cls), (tpls, row) => {
    // split: chia đều cho hai hàng ảnh.
    const list = split && rows.length > 1 ? rows.filter((_, i) => i % 2 === row % 2) : rows;
    return list.map((r, i) => cloneElement(bind(tpls[i % tpls.length], r, i) as El, { key: r.id }));
  });
}

const stack = (tree: ReactNode, rows: Row[]) =>
  repeat(tree, "hm-stack__item", rows, (tpl, r, i) => {
    let n = setText(tpl, "hm-svc__num", `${pad(i + 1)} / ${pad(rows.length)}`);
    n = setText(setText(n, "hm-svc__name", s(r, "title")), "hm-svc__desc", s(r, "desc"));
    n = link(setImg(n, s(r, "image"), s(r, "title")), `/dich-vu/${r.id}`, s(r, "title"));
    return cloneElement(n as El, { style: { "--i": String(i) } });
  });

const projects = (tree: ReactNode, rows: Row[]) =>
  repeat(tree, "hm-proj", rows, (tpl, r, i) => {
    let n = setText(setText(tpl, "hm-proj__num", pad(i + 1)), "hm-proj__name", s(r, "title"));
    n = setImg(setText(n, "hm-proj__desc", s(r, "desc")), s(r, "image"), s(r, "title"));
    return link(n, `/du-an/${r.id}`, s(r, "title"));
  });

const wall = (tree: ReactNode, rows: Row[]) =>
  replaceItems(tree, (e) => has(e, "qt-wall__row"), () => wallRows(rows.map((r) => ({ title: s(r, "title"), image: s(r, "image"), href: `/du-an/${r.id}` }))));

const showcase = (tree: ReactNode, rows: Row[]) =>
  repeat(tree, "hm-shot", rows, (tpl, r) => setImg(setText(tpl, "hm-shot__name", s(r, "name")), s(r, "image"), s(r, "name")));

const customers = (tree: ReactNode, rows: Row[]) =>
  repeat(tree, "hm-moment", rows, (tpl, r) => {
    let n = edit(tpl, (e) => e.type === "strong", (e) => withChildren(e, s(r, "name")));
    n = edit(n, (e) => e.type === "em", (e) => withChildren(e, s(r, "note")));
    return setImg(n, s(r, "image"), s(r, "name"));
  }, true);

const feedback = (tree: ReactNode, rows: Row[]) => repeat(tree, "hm-chat", rows, (tpl, r) => setImg(tpl, s(r, "image"), s(r, "name")));
const partners = (tree: ReactNode, rows: Row[]) =>
  repeat(tree, "hm-logo", rows, (tpl, r) => cloneElement(setImg(tpl, s(r, "image"), s(r, "name")) as El, { title: s(r, "name") }));

/** Khối có tab: dựng lại nút tab và khung nội dung theo danh sách nhóm. */
function tabs(tree: ReactNode, prefix: string, panels: { id: string; label: string; body: (tpl: El) => ReactNode }[]) {
  let n = replaceItems(tree, (e) => has(e, "hm-tabs__btn"), (tpls) =>
    panels.map((p, i) => withChildren(tpls[0], p.label, {
      key: p.id, "data-target": `${prefix}-${p.id}`, "aria-selected": i === 0 ? "true" : "false", className: i === 0 ? "hm-tabs__btn is-active" : "hm-tabs__btn",
    })));
  n = replaceItems(n, (e) => has(e, "hm-tabpanel"), (tpls) =>
    panels.map((p, i) => cloneElement(p.body(tpls[0]) as El, {
      key: p.id, id: `${prefix}-${p.id}`, className: String(tpls[0].props.className).replace(" is-active", "") + (i === 0 ? " is-active" : ""),
    })));
  return n;
}

/** "Giá chỉ : 8.000.000 vnđ": phần sau dấu hai chấm dùng cỡ chữ lớn như bản mẫu. */
function priceLine(tpl: El, value: string) {
  const cut = value.indexOf(":") + 1;
  const span = findAll(tpl, (x) => x.type === "span")[0];
  return edit(tpl, (x) => x.type === "strong", (x) => withChildren(x, [value.slice(0, cut), cloneElement(span, { key: "v" }, `${cut ? " " : ""}${value.slice(cut).trim()}`)]));
}

function packages(tree: ReactNode, lists: Lists, rows: Row[]) {
  const groups = lists.packageGroups ?? [];
  const tpl = byClass(tree, "hm-plan")[0];
  if (!tpl) return tree;
  const lines = byClass(tpl, "hm-plan__desc")[0];
  const ps = (lines.props.children as ReactNode[]).filter((c) => isValidElement(c)) as El[];
  const icon = byClass(tree, "hm-plan__desc").length ? (ps[0].props.children as ReactNode[])[0] : null;
  const price = ps[ps.length - 1];
  const plan = (r: Row) => {
    let n = setText(tpl, "hm-plan__name", s(r, "name"));
    n = edit(n, (e) => has(e, "hm-plan__img"), (e) => (s(r, "image") ? setImg(e, s(r, "image"), s(r, "name")) : null));
    n = edit(n, (e) => has(e, "hm-plan__desc"), (e) => withChildren(e, [
      ...s(r, "features").split("\n").filter((l) => l.trim()).map((l, i) => <p key={i}>{icon}{"  " + l.trim()}</p>),
      s(r, "price") ? cloneElement(priceLine(price, s(r, "price")) as El, { key: "price" }) : null,
    ]));
    n = edit(n, (e) => has(e, "hm-plan__cta"), (e) => cloneElement(e, { "data-hm-zalo": `Chào ${BRAND}, tôi quan tâm gói ${s(r, "name")}. Nhờ tư vấn giúp tôi.` }));
    return cloneElement(n as El, { key: r.id });
  };
  return tabs(tree, "hm-pkg", groups.map((g) => ({
    id: g.id, label: s(g, "name"),
    body: (panel) => withChildren(panel, rows.filter((r) => r.group === g.id).map(plan)),
  })));
}

const viDate = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? d.split("-").reverse().join("/") : d);

function news(tree: ReactNode, lists: Lists, posts: Row[]) {
  const cats = lists.newsCategories ?? [];
  const tpls = byClass(tree, "hm-post");
  if (!tpls.length) return tree;
  const lead = tpls[0], normal = tpls.find((t) => !has(t, "hm-post--lead")) ?? tpls[0];
  const card = (r: Row, i: number) => {
    const cat = s(cats.find((c) => c.id === r.category) ?? ({ id: "" } as Row), "name");
    let n: ReactNode = setText(i ? normal : lead, "hm-post__meta", [cat, viDate(s(r, "date"))].filter(Boolean).join(" · "));
    n = edit(n, (e) => has(e, "hm-post__title"), (e) => withChildren(e, edit(e.props.children, (a) => a.type === "a", (a) => withChildren(a, s(r, "title")))));
    n = setImg(setText(n, "hm-post__desc", s(r, "desc")), s(r, "image"), s(r, "title"));
    return cloneElement(link(n, `/tin-tuc/${r.id}`, s(r, "title")) as El, { key: r.id });
  };
  const body = (rows: Row[]) => (panel: El) =>
    edit(panel, (e) => has(e, "hm-posts"), (e) => withChildren(e, rows.slice(0, 7).map(card)));
  return tabs(tree, "hm-news", [
    { id: "latest", label: "Mới nhất", body: body(posts) },
    ...cats.map((c) => ({ id: c.id, label: s(c, "name"), body: body(posts.filter((p) => p.category === c.id)) })),
  ]);
}

/** Ô chọn nhu cầu trong form lấy theo danh sách dịch vụ. */
const needs = (tree: ReactNode, rows: Row[]) =>
  edit(tree, (e) => e.type === "select", (e) => {
    const first = (e.props.children as ReactNode[]).find((c) => isValidElement(c)) as El;
    return withChildren(e, [cloneElement(first, { key: "0" }), ...[...rows.map((r) => s(r, "title")), "Nhu cầu khác"].map((t) => <option key={t} value={t}>{t}</option>)]);
  });

function menu(tree: ReactNode, rows: Row[]) {
  const top = rows.filter((r) => !r.parent);
  const kids = (id: string) => rows.filter((r) => r.parent === id);
  const item = byClass(tree, "hm-nav-item")[0];
  const plain = byClass(tree, "hm-header__nav")[0];
  if (!item || !plain) return tree;
  const flat = (plain.props.children as ReactNode[]).find((c) => isValidElement(c) && has(c as El, "hm-nav-top")) as El;
  const sub = byClass(item, "hm-nav-sub")[0];

  // Thanh đầu trang
  let n = edit(tree, (e) => has(e, "hm-header__nav"), (nav) => {
    const pill = (nav.props.children as ReactNode[]).find((c) => isValidElement(c) && has(c as El, "hm-header__pill"));
    return withChildren(nav, [pill, ...top.filter((r) => r.inHeader).map((r) => {
      const list = kids(r.id);
      if (!list.length) return cloneElement(flat, { key: r.id, href: s(r, "href") }, s(r, "label"));
      let m = edit(item, (e) => has(e, "hm-nav-top"), (a) => cloneElement(edit(a, (x) => x.type === "span", (x) => withChildren(x, s(r, "label"))) as El, { href: s(r, "href") }));
      m = edit(m, (e) => has(e, "hm-nav-dd"), (dd) => withChildren(dd, list.map((k) => cloneElement(sub, { key: k.id, href: s(k, "href"), title: s(k, "label") }, s(k, "label")))));
      return cloneElement(m as El, { key: r.id });
    })]);
  });

  // Menu mở rộng
  const li = byClass(tree, "hm-menu__item")[0];
  const ul = byClass(tree, "hm-menu__sub")[0];
  const subLi = ul && ((ul.props.children as ReactNode[]).find((c) => isValidElement(c)) as El);
  n = edit(n, (e) => has(e, "hm-menu__list"), (ol) => withChildren(ol, top.map((r, i) => {
    let m = setText(li, "hm-menu__num", pad(i + 1));
    m = edit(m, (e) => has(e, "hm-menu__label"), (e) => withChildren(e, [s(r, "label"), ...(e.props.children as ReactNode[]).filter((c) => isValidElement(c))]));
    m = edit(m, (e) => e.type === "a", (a) => cloneElement(a, { href: s(r, "href"), title: s(r, "label"), style: { "--d": `${(i * 0.035).toFixed(3)}s` } }));
    return cloneElement(m as El, { key: r.id, "data-hm-sub": `hm-sub-${r.id}`, className: kids(r.id).length ? "hm-menu__item has-sub" : "hm-menu__item" });
  })));
  if (ul && subLi) {
    n = edit(n, (e) => has(e, "hm-menu__subs"), (box) => withChildren(box, top.filter((r) => kids(r.id).length).map((r) =>
      cloneElement(ul, { key: r.id, id: `hm-sub-${r.id}` }, ...kids(r.id).map((k) =>
        cloneElement(subLi, { key: k.id }, edit(subLi.props.children, (a) => a.type === "a", (a) => cloneElement(a, { href: s(k, "href"), title: s(k, "label") }, s(k, "label")))))))));
  }
  return n;
}

/** Khối nào dùng danh sách nào. */
export const BINDINGS: Record<string, { list: string; bind: (tree: ReactNode, rows: Row[], lists: Lists) => ReactNode }[]> = {
  header: [{ list: "menu", bind: menu }],
  services: [{ list: "services", bind: stack }],
  projects: [{ list: "projects", bind: projects }],
  wall: [{ list: "projects", bind: wall }],
  showcase: [{ list: "showcase", bind: showcase }],
  customers: [{ list: "customers", bind: customers }],
  feedback: [{ list: "feedback", bind: feedback }],
  partners: [{ list: "partners", bind: partners }],
  packages: [{ list: "packages", bind: (t, r, l) => packages(t, l, r) }],
  news: [{ list: "posts", bind: (t, r, l) => news(t, l, r) }],
  contact: [{ list: "services", bind: needs }],
};
