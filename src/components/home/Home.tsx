import { Fragment, type ReactNode } from "react";
import { SITE } from "@/lib/config";
import { BINDINGS } from "@/lib/cms/lists";
import { FIXED_BLOCKS, type Content } from "@/lib/cms/schema";
import { edit, findAll, has, rewrite, textOf } from "@/lib/cms/tree";
import { SECTIONS } from "./blocks";

/** Thông tin trong "Cấu hình chung" thay cho giá trị mặc định ở mọi khối. */
function globals({ settings: c }: Content): [string, string][] {
  const pairs: [string, string | undefined][] = [
    [SITE.zalo, c.zalo], [`tel:${SITE.phone}`, c.phone && `tel:${c.phone}`], [SITE.phoneDisplay, c.phoneDisplay || c.phone],
    [SITE.email, c.email], [SITE.address, c.address],
  ];
  return pairs.filter((p): p is [string, string] => Boolean(p[1]));
}

const SOCIAL = ["messenger", "facebook", "tiktok", "youtube"] as const;

function social(tree: ReactNode, settings: Record<string, string>) {
  return edit(tree, (e) => e.type === "a", (a) => {
    const img = findAll(a.props.children, (e) => e.type === "img")[0]?.props.alt ?? "";
    const label = `${a.props.title ?? ""} ${a.props["aria-label"] ?? ""} ${img} ${textOf(a)}`.toLowerCase();
    const key = SOCIAL.find((k) => label.includes(k) && settings[k]);
    return key ? <a {...a.props} key={a.key} href={settings[key]} target="_blank" rel="noopener" /> : a;
  });
}

export function renderBlock(name: string, content: Content): ReactNode {
  let tree = SECTIONS[name]();
  tree = rewrite(tree, new Map(content.blocks[name]?.overrides ?? []), globals(content));
  for (const b of BINDINGS[name] ?? []) {
    const rows = content.lists[b.list];
    if (rows) tree = b.bind(tree, rows, content.lists);
  }
  const { logo } = content.settings;
  if (logo) tree = edit(tree, (e) => e.type === "img" && /logo/i.test(`${e.props.className ?? ""} ${e.props.alt ?? ""}`), (e) => <img {...e.props} key={e.key} src={logo} />);
  const { video } = content.settings;
  if (video) tree = edit(tree, (e) => e.type === "video", (e) => <video {...e.props} key={e.key} data-src={video} data-src-mobile={video} />);
  // Tắt Trợ lý AI trong "Cấu hình chung": bỏ nút trên banner và trên thanh nổi. Chưa lưu lần nào thì mặc định là bật.
  if ((content.settings.aiOn as unknown) === false) tree = edit(tree, (e) => has(e, "hm-btn--ai") || has(e, "hm-dock__item--ai"), () => null);
  return social(tree, content.settings);
}

/** Danh sách của khối đang trống (đã quản lý nhưng không có mục nào) thì ẩn cả khối. */
const emptied = (name: string, c: Content) =>
  !["header", "contact"].includes(name) && (BINDINGS[name] ?? []).some((b) => c.lists[b.list]?.length === 0);

export default function Home({ content }: { content: Content }) {
  const order = (n: string, i: number) => content.blocks[n]?.order ?? (i + 1) * 10;
  const main = Object.keys(SECTIONS)
    .filter((n) => !FIXED_BLOCKS.includes(n))
    .map((n, i) => ({ n, o: order(n, i) }))
    .filter(({ n }) => !content.blocks[n]?.hidden && !emptied(n, content))
    .sort((a, b) => a.o - b.o);
  return (
    <>
      {renderBlock("header", content)}
      <main className="hm-main" id="hm-main">
        {main.map(({ n }) => <Fragment key={n}>{renderBlock(n, content)}</Fragment>)}
      </main>
      {renderBlock("overlays", content)}
    </>
  );
}
