// Đọc và biến đổi cây JSX của các khối giao diện (component thuần, không dùng hook).
import { Children, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type El = ReactElement<any>;

export const has = (el: El, cls: string) => String(el.props.className ?? "").split(" ").includes(cls);

export function findAll(node: ReactNode, match: (el: El) => boolean, out: El[] = []): El[] {
  for (const n of Array.isArray(node) ? node : [node]) {
    if (Array.isArray(n)) findAll(n, match, out);
    else if (isValidElement(n)) {
      const el = n as El;
      if (match(el)) out.push(el);
      else findAll(el.props.children, match, out);
    }
  }
  return out;
}
export const byClass = (node: ReactNode, cls: string) => findAll(node, (e) => has(e, cls));

export const textOf = (node: ReactNode): string =>
  typeof node === "string" || typeof node === "number" ? String(node)
  : Array.isArray(node) ? node.map(textOf).join("")
  : isValidElement(node) ? textOf((node as El).props.children) : "";

/** Dựng lại phần tử với danh sách con mới. */
export const withChildren = (el: El, kids: ReactNode, props: object = {}) =>
  Array.isArray(kids) ? (kids.length ? cloneElement(el, props, ...kids) : cloneElement(el, props, null)) : cloneElement(el, props, kids);

/** Thay các phần tử khớp điều kiện; phần còn lại giữ nguyên. */
export function edit(node: ReactNode, match: (el: El) => boolean, fn: (el: El, i: number) => ReactNode): ReactNode {
  let i = 0;
  const walk = (n: ReactNode): ReactNode => {
    if (Array.isArray(n)) return n.map(walk);
    if (!isValidElement(n)) return n;
    const el = n as El;
    if (match(el)) return fn(el, i++);
    return el.props.children === undefined ? el : withChildren(el, walk(el.props.children));
  };
  return walk(node);
}

/** Trong phần tử cha, thay toàn bộ con khớp `isItem` bằng `items` (đặt tại vị trí mục đầu tiên). */
export function replaceItems(node: ReactNode, isItem: (el: El) => boolean, items: (tpls: El[], container: number) => ReactNode[]): ReactNode {
  const holds = (el: El) => Children.toArray(el.props.children).some((c) => isValidElement(c) && isItem(c as El));
  return edit(node, holds, (el, n) => {
    const kids = Children.toArray(el.props.children);
    const tpls = kids.filter((c) => isValidElement(c) && isItem(c as El)) as El[];
    const first = kids.indexOf(tpls[0]);
    const keep = (c: ReactNode) => !(isValidElement(c) && isItem(c as El)) && !(typeof c === "string" && !c.trim());
    return withChildren(el, [...kids.slice(0, first).filter(keep), ...items(tpls, n), ...kids.slice(first).filter(keep)]);
  });
}

const ATTRS = ["alt", "title", "aria-label", "data-label", "data-hm-zalo"] as const;

/** Mọi chữ và ảnh sửa được trong một khối, theo thứ tự xuất hiện. */
export function editable(node: ReactNode, skip: (el: El) => boolean): { value: string; image: boolean }[] {
  const seen = new Map<string, boolean>();
  const walk = (n: ReactNode) => {
    if (typeof n === "string") { const t = n.trim(); if (t && /\p{L}|\p{N}/u.test(t)) seen.set(t, false); }
    else if (Array.isArray(n)) n.forEach(walk);
    else if (isValidElement(n)) {
      const el = n as El;
      if (skip(el)) return;
      if (el.type === "img" && el.props.src) seen.set(el.props.src, true);
      walk(el.props.children);
    }
  };
  walk(node);
  return [...seen].map(([value, image]) => ({ value, image }));
}

/** Áp dụng phần sửa chữ/ảnh (theo giá trị gốc) và thay thông tin liên hệ ở mọi nơi. */
export function rewrite(node: ReactNode, exact: Map<string, string>, global: [string, string][]): ReactNode {
  const all = (s: string) => global.reduce((acc, [a, b]) => acc.split(a).join(b), s);
  const value = (s: string) => {
    const t = s.trim();
    const hit = exact.get(t);
    return all(hit === undefined ? s : s.replace(t, () => hit));
  };
  const walk = (n: ReactNode): ReactNode => {
    if (typeof n === "string") return value(n);
    if (Array.isArray(n)) return n.map(walk);
    if (!isValidElement(n)) return n;
    const el = n as El;
    const props: Record<string, unknown> = {};
    if (typeof el.props.href === "string") props.href = all(el.props.href);
    if (el.type === "img" && exact.has(el.props.src)) props.src = exact.get(el.props.src);
    for (const a of ATTRS) if (typeof el.props[a] === "string") props[a] = value(el.props[a]);
    return el.props.children === undefined ? cloneElement(el, props) : withChildren(el, walk(el.props.children), props);
  };
  return walk(node);
}
