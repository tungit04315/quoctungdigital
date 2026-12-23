import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getBrands, getCategories } from "@/lib/queries";
import { ProductForm } from "@/components/admin/ProductForm";

export const metadata: Metadata = { title: "Thêm sản phẩm" };

export default async function NewProduct() {
  await requireAdmin();
  return (
    <div className="space-y-4">
      <Link href="/admin/san-pham" className="text-sm font-semibold text-brand">← Danh sách sản phẩm</Link>
      <h1 className="text-2xl font-extrabold text-navy">Thêm sản phẩm</h1>
      <ProductForm categories={getCategories()} brands={getBrands()} />
    </div>
  );
}
