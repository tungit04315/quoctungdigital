/**
 * Bộ lọc HTML cho nội dung mô tả sản phẩm (không dùng thư viện ngoài, chạy được cả server lẫn trình duyệt).
 *
 * Nguyên tắc an toàn: KHÔNG "xóa phần nguy hiểm khỏi chuỗi gốc" mà DỰNG LẠI HTML mới từ danh sách cho phép:
 * chỉ thẻ, thuộc tính và kiểu CSS nằm trong danh sách trắng mới được ghi ra; mọi văn bản được escape;
 * thẻ không biết thì bỏ thẻ (giữ chữ), riêng script/style/iframe... bỏ luôn cả nội dung bên trong.
 */

const VOID = new Set(["br", "hr", "img"]);
const ALLOWED = new Set([
  "p", "br", "strong", "b", "em", "i", "u", "s", "strike", "del", "sub", "sup", "h2", "h3", "h4",
  "ul", "ol", "li", "blockquote", "a", "img", "table", "thead", "tbody", "tfoot", "tr", "th", "td",
  "hr", "span", "div", "pre", "code", "figure", "figcaption",
]);
// Thẻ bị bỏ cả nội dung bên trong.
const DROP_CONTENT = new Set(["script", "style", "iframe", "object", "embed", "noscript", "template", "textarea", "select", "svg", "math", "title", "head", "frameset", "applet", "audio", "video", "canvas", "form", "button", "option"]);
const RENAME: Record<string, string> = { h1: "h2", h5: "h4", h6: "h4", font: "span", center: "div" };

const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", colon: ":", tab: "\t", newline: "\n", lpar: "(", rpar: ")", sol: "/" };

function decodeEntities(s: string): string {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);?/gi, (m, e: string) => {
    if (e[0] === "#") {
      const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : "";
    }
    const v = NAMED[e.toLowerCase()];
    return v !== undefined ? v : m;
  });
}

const escText = (s: string) => s.replace(/&(?!(?:#\d+|#x[0-9a-f]+|[a-z][a-z0-9]*);)/gi, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const escAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function safeUrl(raw: string, kind: "href" | "src"): string | null {
  const v = decodeEntities(raw).trim();
  // Loại ký tự điều khiển/khoảng trắng chèn giữa scheme (vd "java\nscript:") trước khi kiểm tra.
  const probe = v.replace(/[\u0000-\u0020\u007f-\u009f\u200b-\u200f\u2028\u2029\ufeff]/g, "").toLowerCase();
  if (!probe || probe.length > 2000) return null;
  if (kind === "src") {
    if (/^\/uploads\/[a-f0-9]{24}\.(?:jpg|png|webp|gif|avif)$/.test(v)) return v;
    if (/^https:\/\/[^\s"'<>]+$/i.test(v)) return v;
    return null;
  }
  if (/^(https?:\/\/|mailto:|tel:)/.test(probe)) return /[\s"'<>]/.test(v) ? encodeURI(v) : v;
  if (probe.startsWith("//")) return null;
  if (/^[/#?]/.test(probe)) return v;
  return null;
}

/** Lớp CSS duy nhất được giữ lại (căn ảnh và khung ảnh có chú thích); mọi lớp khác bị bỏ. */
const ALLOWED_CLASSES = new Set(["rte-img-left", "rte-img-right", "rte-img-center", "rte-fig-left", "rte-fig-right", "rte-fig-center", "rte-pagebreak"]);

/** Phông chữ cho phép: chỉ nhận tên có trong danh sách và luôn ghi ra chuỗi phông chuẩn của hệ thống (không bao giờ ghi lại chuỗi người dùng gửi). */
export const FONT_STACKS: Record<string, string> = {
  "arial": "Arial, Helvetica, sans-serif",
  "verdana": "Verdana, Geneva, sans-serif",
  "tahoma": "Tahoma, Geneva, sans-serif",
  "trebuchet ms": "'Trebuchet MS', Helvetica, sans-serif",
  "times new roman": "'Times New Roman', Times, serif",
  "georgia": "Georgia, serif",
  "courier new": "'Courier New', Courier, monospace",
  "comic sans ms": "'Comic Sans MS', cursive, sans-serif",
};
function safeFontFamily(v: string): string | null {
  const first = v.split(",")[0].replace(/["']/g, "").trim().toLowerCase();
  return FONT_STACKS[first] ?? null;
}

/** Địa chỉ nhúng video/bản đồ được phép (chuẩn hóa về dạng nhúng); mọi địa chỉ khác trả về null. */
export function normalizeEmbedUrl(raw: string): string | null {
  const v = decodeEntities(raw).trim();
  if (!v || v.length > 1800 || /[\s"'<>]/.test(v)) return null;
  const yt = /^https:\/\/(?:www\.|m\.)?youtube\.com\/watch\?(?:[^#]*&)?v=([\w-]{6,20})/i.exec(v)
    ?? /^https:\/\/youtu\.be\/([\w-]{6,20})/i.exec(v)
    ?? /^https:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/(?:embed|shorts)\/([\w-]{6,20})/i.exec(v);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vm = /^https:\/\/(?:player\.)?vimeo\.com\/(?:video\/)?(\d{5,12})/i.exec(v);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  if (/^https:\/\/www\.google\.com\/maps\/embed\?[\w=&%.!,;:+\-/@()$]{1,1500}$/i.test(v)) return v;
  return null;
}

const DIR_TAGS = new Set(["p", "div", "h2", "h3", "h4", "li", "ul", "ol", "blockquote", "pre", "td", "th"]);

const COLOR_RE = /^(?:#[0-9a-f]{3,8}|rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*(?:0|1|0?\.\d+)\s*)?\)|[a-z]{3,20})$/i;

/** Cỡ chữ cho phép: px 8–72, em/rem 0.5–4, % 50–400 (chặn giá trị quá lớn làm vỡ giao diện). */
function safeFontSize(v: string): boolean {
  const m = /^(\d{1,3}(?:\.\d{1,2})?)(px|em|rem|%)$/.exec(v);
  if (!m) return false;
  const n = parseFloat(m[1]);
  return m[2] === "px" ? n >= 8 && n <= 72 : m[2] === "%" ? n >= 50 && n <= 400 : n >= 0.5 && n <= 4;
}

function safeStyle(raw: string): string {
  const out: string[] = [];
  for (const decl of decodeEntities(raw).split(";")) {
    const i = decl.indexOf(":");
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim().toLowerCase();
    const val = decl.slice(i + 1).trim().toLowerCase();
    if (prop === "text-align" && /^(left|right|center|justify)$/.test(val)) out.push(`text-align:${val}`);
    else if ((prop === "color" || prop === "background-color") && COLOR_RE.test(val) && !/^(?:expression|url|javascript)/.test(val)) out.push(`${prop}:${val}`);
    else if (prop === "font-weight" && /^(bold|normal|[1-9]00)$/.test(val)) out.push(`font-weight:${val}`);
    else if (prop === "font-style" && /^(italic|normal)$/.test(val)) out.push(`font-style:${val}`);
    else if (prop === "font-size" && safeFontSize(val)) out.push(`font-size:${val}`);
    else if (prop === "font-family") { const f = safeFontFamily(val); if (f) out.push(`font-family:${f}`); }
    else if (prop === "text-decoration" && /^(underline|line-through|none)$/.test(val)) out.push(`text-decoration:${val}`);
  }
  return out.join(";");
}

const TAG_RE = /<!--[\s\S]*?(?:-->|$)|<\/?[a-zA-Z][^\s/>]*(?:"[^"]*"|'[^']*'|[^'">])*>|<[!?][^>]*>?/g;
const ATTR_RE = /([^\s"'<>/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function parseAttrs(rawAttrs: string): Map<string, string> {
  const attrs = new Map<string, string>();
  ATTR_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = ATTR_RE.exec(rawAttrs))) {
    const name = m[1].toLowerCase();
    const val = m[2] ?? m[3] ?? m[4] ?? "";
    if (!attrs.has(name)) attrs.set(name, val);
  }
  return attrs;
}

/** iframe: chỉ phát ra khi nguồn nằm trong danh sách cho phép; thuộc tính được dựng lại hoàn toàn và luôn có sandbox. */
function buildIframe(rawAttrs: string): string {
  const attrs = parseAttrs(rawAttrs);
  const src = attrs.has("src") ? normalizeEmbedUrl(attrs.get("src")!) : null;
  if (!src) return "";
  const num = (k: string, d: number, lo: number, hi: number) => { const n = parseInt(attrs.get(k) ?? "", 10); return n >= lo && n <= hi ? n : d; };
  const w = num("width", 560, 120, 1200), h = num("height", 315, 80, 1000);
  const title = decodeEntities(attrs.get("title") ?? "Video").slice(0, 100);
  return `<iframe src="${escAttr(src)}" title="${escAttr(title)}" width="${w}" height="${h}" loading="lazy" allowfullscreen referrerpolicy="strict-origin-when-cross-origin" sandbox="allow-scripts allow-same-origin allow-presentation allow-popups" style="max-width:100%;height:auto;aspect-ratio:${w}/${h};border:0"></iframe>`;
}

function buildAttrs(tag: string, rawAttrs: string): string {
  const attrs = parseAttrs(rawAttrs);
  const out: string[] = [];
  const style = attrs.has("style") ? safeStyle(attrs.get("style")!) : "";
  const color = attrs.get("color"); // thẻ <font color="..."> do execCommand cũ tạo ra
  let st = style;
  if (color && COLOR_RE.test(decodeEntities(color).trim())) st = (st ? st + ";" : "") + `color:${decodeEntities(color).trim().toLowerCase()}`;
  const align = attrs.get("align")?.toLowerCase();
  if (align && /^(left|right|center|justify)$/.test(align) && !/text-align/.test(st)) st = (st ? st + ";" : "") + `text-align:${align}`;

  if (tag === "a") {
    const href = attrs.has("href") ? safeUrl(attrs.get("href")!, "href") : null;
    if (href) {
      out.push(`href="${escAttr(href)}"`);
      if (/^https?:/i.test(href)) out.push('target="_blank"', 'rel="noopener noreferrer nofollow"');
    }
    if (attrs.has("title")) out.push(`title="${escAttr(decodeEntities(attrs.get("title")!).slice(0, 200))}"`);
    const id = decodeEntities(attrs.get("id") ?? "").trim();
    if (/^neo-[a-z0-9-]{1,40}$/.test(id)) out.push(`id="${id}"`); // neo (anchor) do trình soạn thảo tạo; tiền tố neo- tránh trùng id của trang
  } else if (tag === "img") {
    const src = attrs.has("src") ? safeUrl(attrs.get("src")!, "src") : null;
    if (!src) return "";
    out.push(`src="${escAttr(src)}"`, `alt="${escAttr(decodeEntities(attrs.get("alt") ?? "").slice(0, 200))}"`, 'loading="lazy"');
    for (const k of ["width", "height"]) {
      const n = parseInt(attrs.get(k) ?? "", 10);
      if (n > 0 && n <= 4000) out.push(`${k}="${n}"`);
    }
  } else if (tag === "td" || tag === "th") {
    for (const k of ["colspan", "rowspan"]) {
      const n = parseInt(attrs.get(k) ?? "", 10);
      if (n > 1 && n <= 20) out.push(`${k}="${n}"`);
    }
  }
  if (tag === "img" || tag === "figure" || tag === "div") {
    let cls = (attrs.get("class") ?? "").split(/\s+/).filter((c) => ALLOWED_CLASSES.has(c));
    if (tag === "div") cls = cls.filter((c) => c === "rte-pagebreak");
    if (cls.length) out.push(`class="${[...new Set(cls)].join(" ")}"`);
    if (tag === "div" && cls.length) st = (st ? st + ";" : "") + "break-after:page;page-break-after:always";
  }
  const dir = attrs.get("dir")?.toLowerCase();
  if ((dir === "ltr" || dir === "rtl") && DIR_TAGS.has(tag)) out.push(`dir="${dir}"`);
  if (st) out.push(`style="${escAttr(st)}"`);
  return out.length ? " " + out.join(" ") : "";
}

export function sanitizeHtml(input: string): string {
  const src = String(input ?? "").replace(/\u0000/g, "").slice(0, 200_000);
  let out = "";
  const stack: string[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  TAG_RE.lastIndex = 0;

  const closeTo = (tag: string) => {
    const idx = stack.lastIndexOf(tag);
    if (idx < 0) return;
    while (stack.length > idx) out += `</${stack.pop()}>`;
  };

  while ((m = TAG_RE.exec(src))) {
    out += escText(src.slice(last, m.index));
    last = TAG_RE.lastIndex;
    const tok = m[0];
    if (tok.startsWith("<!") || tok.startsWith("<?")) continue; // chú thích, doctype
    const t = /^<(\/?)([a-zA-Z][^\s/>]*)([\s\S]*?)\/?>$/.exec(tok);
    if (!t) { continue; }
    const closing = t[1] === "/";
    let name = t[2].toLowerCase();

    if (DROP_CONTENT.has(name)) {
      if (name === "iframe" && !closing) out += buildIframe(t[3] ?? "");
      if (!closing && !(name === "iframe" && tok.endsWith("/>"))) {
        const re = new RegExp(`</${name}[\\s/>]`, "i");
        const rest = src.slice(last);
        const j = rest.search(re);
        if (j < 0) { last = src.length; TAG_RE.lastIndex = src.length; }
        else {
          const gt = rest.indexOf(">", j);
          last = last + (gt < 0 ? rest.length : gt + 1);
          TAG_RE.lastIndex = last;
        }
      }
      continue;
    }
    name = RENAME[name] ?? name;
    if (!ALLOWED.has(name)) continue; // bỏ thẻ, giữ chữ
    if (closing) { if (!VOID.has(name)) closeTo(name); continue; }
    const attrs = buildAttrs(name, t[3] ?? "");
    if (name === "img" && !attrs) continue; // ảnh không có nguồn hợp lệ
    if (VOID.has(name)) { out += `<${name}${attrs}>`; continue; }
    // <p> không lồng <p>; <li> tự đóng <li> trước đó cùng cấp.
    if (name === "p" && stack[stack.length - 1] === "p") out += `</${stack.pop()}>`;
    if (name === "li" && stack[stack.length - 1] === "li") out += `</${stack.pop()}>`;
    if (stack.length > 60) continue;
    stack.push(name);
    out += `<${name}${attrs}>`;
  }
  out += escText(src.slice(last));
  while (stack.length) out += `</${stack.pop()}>`;
  return out;
}

/** Văn bản thường (dữ liệu cũ, chỉ có xuống dòng) → HTML đoạn văn để hiển thị/soạn thảo. */
export function plainToHtml(text: string): string {
  return text.replace(/\r/g, "").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
    .map((p) => `<p>${escText(p).replace(/\n/g, "<br>")}</p>`).join("");
}

export const looksLikeHtml = (s: string) => /<\/?[a-z][a-z0-9]*(?:\s[^>]*)?>/i.test(s);

/** Chuẩn hóa mô tả (HTML mới hoặc văn bản cũ) thành HTML an toàn. */
export function descriptionToSafeHtml(desc: string): string {
  return looksLikeHtml(desc) ? sanitizeHtml(desc) : plainToHtml(desc);
}
