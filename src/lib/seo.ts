import type { Metadata } from "next";
import { getDb } from "./db";
import { SITE } from "./config";
import { contactInfo, getBranding } from "./settings";
import { categoryPath, effectivePrice, getCategories, getProductById, type Product } from "./queries";
import { getPageFull, pageBodyHtml, pagePath, type PageFull } from "./pages";
import {
  SEO_LIMITS, clip, emptySeo, getSystemRoute, isEmptySeo, isRobotsFlag, jsonLdString, stripHtml, validateSchemaJson,
  type SeoMeta, type SeoScope,
} from "./seo-shared";

interface SeoRow {
  seo_title: string; seo_keywords: string; seo_description: string; main_keyword: string;
  robots_index: number; robots_flags: string; schema_json: string;
}

/** Cấu hình SEO đã lưu; `null` nếu chưa tùy chỉnh (trang dùng giá trị mặc định). */
export function getSeo(scope: SeoScope, key: string): SeoMeta | null {
  const r = getDb().prepare("SELECT * FROM seo_meta WHERE scope = ? AND key = ?").get(scope, key) as SeoRow | undefined;
  if (!r) return null;
  return {
    seo_title: r.seo_title, seo_keywords: r.seo_keywords, seo_description: r.seo_description, main_keyword: r.main_keyword,
    robots_index: !!r.robots_index, robots_flags: r.robots_flags.split(",").filter(isRobotsFlag), schema_json: r.schema_json,
  };
}

/** Lưu SEO; nếu toàn bộ giá trị là mặc định thì xóa dòng để trang quay về cấu hình mặc định. */
export function saveSeo(scope: SeoScope, key: string, s: SeoMeta): void {
  const db = getDb();
  if (isEmptySeo(s)) { db.prepare("DELETE FROM seo_meta WHERE scope = ? AND key = ?").run(scope, key); return; }
  db.prepare(
    `INSERT INTO seo_meta (scope, key, seo_title, seo_keywords, seo_description, main_keyword, robots_index, robots_flags, schema_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(scope, key) DO UPDATE SET seo_title = excluded.seo_title, seo_keywords = excluded.seo_keywords, seo_description = excluded.seo_description,
       main_keyword = excluded.main_keyword, robots_index = excluded.robots_index, robots_flags = excluded.robots_flags, schema_json = excluded.schema_json, updated_at = excluded.updated_at`,
  ).run(scope, key, s.seo_title, s.seo_keywords, s.seo_description, s.main_keyword, s.robots_index ? 1 : 0, s.robots_flags.join(","), s.schema_json);
}

export function deleteSeo(scope: SeoScope, key: string): void {
  getDb().prepare("DELETE FROM seo_meta WHERE scope = ? AND key = ?").run(scope, key);
}

export function renameSeoKey(scope: SeoScope, from: string, to: string): void {
  getDb().prepare("UPDATE seo_meta SET key = ? WHERE scope = ? AND key = ?").run(to, scope, from);
}

/** Tập khóa đã đặt "No Index" của một loại trang (để loại khỏi sitemap). */
export function noIndexKeys(scope: SeoScope): Set<string> {
  const rows = getDb().prepare("SELECT key FROM seo_meta WHERE scope = ? AND robots_index = 0").all(scope) as { key: string }[];
  return new Set(rows.map((r) => r.key));
}

/** Đọc & kiểm tra phần SEO trong biểu mẫu quản trị. */
export function parseSeoForm(fd: FormData): { seo: SeoMeta; fieldErrors: Record<string, string> } {
  const get = (k: string, max: number) => String(fd.get(k) ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, max);
  const fieldErrors: Record<string, string> = {};
  const seo = emptySeo();
  seo.seo_title = get("seo_title", SEO_LIMITS.title);
  seo.seo_keywords = get("seo_keywords", SEO_LIMITS.keywords);
  seo.seo_description = get("seo_description", SEO_LIMITS.description);
  seo.main_keyword = get("main_keyword", SEO_LIMITS.mainKeyword);
  seo.robots_index = String(fd.get("robots_index") ?? "1") !== "0";
  seo.robots_flags = fd.getAll("robots_flag").map(String).filter(isRobotsFlag);
  const chk = validateSchemaJson(String(fd.get("schema_json") ?? ""));
  if (chk.ok) seo.schema_json = chk.pretty; else fieldErrors.schema_json = chk.error;
  return { seo, fieldErrors };
}

/* ---------------- Metadata & Schema cho trang công khai ---------------- */

/** Ghép cấu hình SEO tùy chỉnh (nếu có) lên metadata mặc định của trang. */
export function seoMetadata(scope: SeoScope, key: string, base: Metadata = {}): Metadata {
  const s = getSeo(scope, key);
  if (!s) return base;
  const out: Metadata = { ...base };
  if (s.seo_title) {
    out.title = { absolute: s.seo_title };
    out.openGraph = { ...base.openGraph, title: s.seo_title };
  }
  if (s.seo_description) {
    out.description = s.seo_description;
    out.openGraph = { ...(out.openGraph ?? base.openGraph), description: s.seo_description };
  }
  if (s.seo_keywords) out.keywords = s.seo_keywords;
  // Trang đang bị chặn lập chỉ mục bởi logic có sẵn (vd. danh mục có bộ lọc) thì giữ nguyên.
  const br = base.robots;
  const baseBlocks = typeof br === "object" && br !== null && (br as { index?: boolean }).index === false;
  if (!baseBlocks) {
    out.robots = {
      index: s.robots_index,
      follow: !s.robots_flags.includes("nofollow"),
      ...(s.robots_flags.includes("noarchive") ? { noarchive: true } : {}),
      ...(s.robots_flags.includes("noimageindex") ? { noimageindex: true } : {}),
      ...(s.robots_flags.includes("nosnippet") ? { nosnippet: true } : {}),
    };
  }
  return out;
}

const abs = (u: string) => (/^https?:\/\//i.test(u) ? u : `${SITE.url}${u.startsWith("/") ? "" : "/"}${u}`);
const iso = (sqlTime: string) => (sqlTime ? `${sqlTime.replace(" ", "T")}Z` : undefined);

function breadcrumb(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

const orgRef = { "@id": `${SITE.url}/#organization` };

function webPage(type: string, path: string, name: string, description: string, extra: Record<string, unknown> = {}) {
  return {
    "@type": type, "@id": `${abs(path)}#webpage`, url: abs(path), name, ...(description ? { description } : {}),
    inLanguage: "vi-VN", isPartOf: { "@id": `${SITE.url}/#website` }, publisher: orgRef, ...extra,
  };
}

/** JSON-LD Product (tách ra từ trang sản phẩm để dùng chung cho schema tự động). */
export function productJsonLd(p: Product) {
  const offers = p.variants.map((v) => ({
    "@type": "Offer",
    priceCurrency: "VND",
    price: effectivePrice(v, p.sale_ends_at),
    availability: v.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    itemCondition: p.condition === "used" ? "https://schema.org/UsedCondition" : "https://schema.org/NewCondition",
    url: `${SITE.url}/san-pham/${p.slug}`,
    sku: v.sku || undefined,
  }));
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.short_desc,
    brand: { "@type": "Brand", name: p.brand_name },
    category: p.category_name,
    image: p.images.map(abs),
    offers,
  };
}

/** Schema JSON-LD tự động theo loại trang; `null` nếu không tìm thấy đối tượng. */
export function autoSchema(scope: SeoScope, key: string): object | null {
  if (scope === "route") {
    const r = getSystemRoute(key);
    if (!r) return null;
    const ci = contactInfo();
    const org = {
      "@type": "Organization", "@id": `${SITE.url}/#organization`, name: SITE.name, legalName: SITE.legalName, url: SITE.url,
      telephone: ci.tel, email: ci.email, address: { "@type": "PostalAddress", streetAddress: ci.address, addressCountry: "VN" },
      ...(getBranding().logo ? { logo: abs(getBranding().logo) } : {}),
    };
    if (key === "home") {
      return {
        "@context": "https://schema.org",
        "@graph": [
          org,
          {
            "@type": "WebSite", "@id": `${SITE.url}/#website`, url: SITE.url, name: SITE.name, inLanguage: "vi-VN", publisher: orgRef,
            potentialAction: { "@type": "SearchAction", target: `${SITE.url}/tim-kiem?q={search_term_string}`, "query-input": "required name=search_term_string" },
          },
        ],
      };
    }
    const type = key === "lien-he" ? "ContactPage" : key === "khuyen-mai" ? "CollectionPage" : "WebPage";
    return {
      "@context": "https://schema.org",
      "@graph": [webPage(type, r.path, r.label, r.description), breadcrumb([{ name: "Trang chủ", path: "/" }, { name: r.label, path: r.path }])],
    };
  }
  if (scope === "page") {
    const p = getPageFull(key);
    if (!p) return null;
    const path = pagePath(p.slug);
    return {
      "@context": "https://schema.org",
      "@graph": [
        webPage("WebPage", path, p.title, p.description, { ...(p.image ? { primaryImageOfPage: { "@type": "ImageObject", url: abs(p.image) } } : {}), dateModified: iso(p.updated_at) }),
        breadcrumb([{ name: "Trang chủ", path: "/" }, { name: p.title, path }]),
      ],
    };
  }
  if (scope === "category") {
    const all = getCategories();
    const c = all.find((x) => String(x.id) === key);
    if (!c) return null;
    const trail = categoryPath(c, new Map(all.map((x) => [x.id, x])));
    const path = `/danh-muc/${c.slug}`;
    return {
      "@context": "https://schema.org",
      "@graph": [
        webPage("CollectionPage", path, c.name, c.description),
        breadcrumb([{ name: "Trang chủ", path: "/" }, ...trail.map((t) => ({ name: t.name, path: `/danh-muc/${t.slug}` }))]),
      ],
    };
  }
  const id = Number(key);
  const p = Number.isInteger(id) ? getProductById(id) : undefined;
  return p ? productJsonLd(p) : null;
}

/** Chuỗi JSON-LD để in ra trang: ưu tiên schema quản trị đã lưu, nếu trống dùng schema tự động. */
export function resolveSchema(scope: SeoScope, key: string, auto?: object | null): string | null {
  const saved = getSeo(scope, key)?.schema_json.trim();
  if (saved) {
    const chk = validateSchemaJson(saved);
    if (chk.ok && !chk.empty) return jsonLdString(JSON.parse(chk.pretty));
  }
  const data = auto === undefined ? autoSchema(scope, key) : auto;
  return data ? jsonLdString(data) : null;
}

/** Metadata mặc định của trang nội dung (mô tả lấy từ ô Mô tả, nếu trống thì trích từ nội dung) rồi ghép SEO tùy chỉnh. */
export function pageMetadata(p: PageFull): Metadata {
  const path = pagePath(p.slug);
  const description = p.description || clip(stripHtml(pageBodyHtml(p.content)), 155) || p.title;
  return seoMetadata("page", p.slug, {
    title: p.title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", title: p.title, description, url: path, images: p.image ? [{ url: p.image }] : undefined },
  });
}
