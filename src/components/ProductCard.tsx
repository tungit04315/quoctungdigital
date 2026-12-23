import Link from "next/link";
import type { Product } from "@/lib/queries";
import { formatVnd } from "@/lib/format";
import { ProductImage } from "./ProductImage";
import { QuickAdd } from "./QuickAdd";

export function ProductCard({ p, priority = false }: { p: Product; priority?: boolean }) {
  const quickVariant = p.variants.find((v) => v.stock > 0);
  return (
    <article className="product-card card relative flex h-full flex-col overflow-hidden">
      {p.discountPercent > 0 && (
        <span className="absolute left-2 top-2 z-10 rounded-md bg-brand px-2 py-0.5 text-xs font-bold text-white">-{p.discountPercent}%</span>
      )}
      {p.is_new && p.discountPercent === 0 && (
        <span className="absolute left-2 top-2 z-10 rounded-md bg-navy px-2 py-0.5 text-xs font-bold text-white">Mới</span>
      )}
      <Link href={`/san-pham/${p.slug}`} className="block p-3" aria-label={p.name}>
        <div className="aspect-square overflow-hidden rounded-xl bg-surface">
          <ProductImage product={p} priority={priority} />
        </div>
      </Link>
      <div className="flex flex-1 flex-col gap-1.5 px-3 pb-3">
        <h3 className="line-clamp-2 min-h-[2.6rem] text-sm font-semibold leading-snug">
          <Link href={`/san-pham/${p.slug}`} className="hover:text-brand">{p.name}</Link>
        </h3>
        <p className="line-clamp-2 text-xs text-muted">{p.short_desc}</p>
        <div className="mt-auto pt-1">
          {p.inStock ? (
            <div className="flex flex-wrap items-baseline gap-x-2">
              <span className="text-base font-extrabold text-brand">{p.variants.length > 1 ? "Từ " : ""}{formatVnd(p.price)}</span>
              {p.original > p.price && <span className="text-xs text-muted line-through">{formatVnd(p.original)}</span>}
            </div>
          ) : (
            <span className="text-sm font-semibold text-danger">Tạm hết hàng</span>
          )}
        </div>
        {quickVariant && p.variants.length === 1 ? (
          <QuickAdd variantId={quickVariant.id} name={p.name} />
        ) : (
          <Link href={`/san-pham/${p.slug}`} className="btn btn-outline !min-h-10 !py-1.5 text-sm">Xem chi tiết</Link>
        )}
      </div>
    </article>
  );
}
