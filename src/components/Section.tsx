import Link from "next/link";
import type { Product } from "@/lib/queries";
import { ProductCard } from "./ProductCard";

export function ProductSection({ title, href, products, accent = false }: { title: string; href?: string; products: Product[]; accent?: boolean }) {
  if (products.length === 0) return null;
  return (
    <section className={`mt-10 ${accent ? "rounded-2xl bg-gradient-to-br from-orange-50 to-red-50 p-4 sm:p-6" : ""}`}>
      <div className="mb-4 flex items-end justify-between gap-3">
        <h2 className="text-xl font-extrabold text-navy sm:text-2xl">{title}</h2>
        {href && <Link href={href} className="shrink-0 text-sm font-semibold text-brand hover:underline">Xem tất cả →</Link>}
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {products.map((p) => <div key={p.id} className="reveal"><ProductCard p={p} /></div>)}
      </div>
    </section>
  );
}

export function Breadcrumb({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="py-3 text-sm text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => (
          <li key={i} className="flex items-center gap-1.5">
            {it.href ? <Link href={it.href} className="hover:text-brand">{it.label}</Link> : <span className="font-medium text-ink" aria-current="page">{it.label}</span>}
            {i < items.length - 1 && <span aria-hidden="true">/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function Pagination({ page, pages, basePath, params }: { page: number; pages: number; basePath: string; params: Record<string, string | undefined> }) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) sp.set(k, v);
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  const nums = Array.from({ length: pages }, (_, i) => i + 1).filter((p) => p === 1 || p === pages || Math.abs(p - page) <= 1);
  return (
    <nav aria-label="Phân trang" className="mt-8 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && <Link href={href(page - 1)} className="btn btn-outline !min-h-10">← Trước</Link>}
      {nums.map((p, idx) => (
        <span key={p} className="flex items-center gap-2">
          {idx > 0 && nums[idx - 1] !== p - 1 && <span aria-hidden="true">…</span>}
          <Link href={href(p)} aria-current={p === page ? "page" : undefined}
            className={`flex h-10 min-w-10 items-center justify-center rounded-xl border px-3 font-semibold ${p === page ? "border-brand bg-brand text-white" : "border-line hover:border-brand"}`}>{p}</Link>
        </span>
      ))}
      {page < pages && <Link href={href(page + 1)} className="btn btn-outline !min-h-10">Sau →</Link>}
    </nav>
  );
}
