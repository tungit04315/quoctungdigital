import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getBrands, getCategories, getProductById } from "@/lib/queries";
import { ProductForm } from "@/components/admin/ProductForm";
import { CrumbLabel } from "@/components/admin/CrumbLabel";

export const metadata: Metadata = { title: "Sửa sản phẩm" };
type Props = { params: Promise<{ id: string }> };

export default async function EditProduct({ params }: Props) {
  await requireAdmin();
  const { id } = await params;
  const product = getProductById(parseInt(id, 10) || 0);
  if (!product) notFound();
  return (
    <div className="space-y-4">
      <CrumbLabel label={product.name} />
      <Link href="/admin/san-pham" className="text-sm font-semibold text-brand">← Danh sách sản phẩm</Link>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-extrabold text-navy">Sửa: {product.name}</h1>
        <Link href={`/san-pham/${product.slug}`} className="text-sm font-semibold text-brand" target="_blank" rel="noopener">Xem trên website ↗</Link>
      </div>
      <ProductForm key={product.id} product={product} categories={getCategories()} brands={getBrands()} />
    </div>
  );
}
