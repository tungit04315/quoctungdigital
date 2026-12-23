import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getBrands } from "@/lib/queries";
import { BrandForm } from "@/components/admin/AdminForms";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { deleteBrand } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Thương hiệu" };
type Props = { searchParams: Promise<{ error?: string }> };

export default async function AdminBrands({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const brands = getBrands();
  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-extrabold text-navy">Thương hiệu <span className="text-base font-semibold text-muted">({brands.length})</span></h1>
      {sp.error === "inuse" && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-danger">Không thể xóa vì vẫn còn sản phẩm thuộc thương hiệu này. Hãy chuyển hoặc xóa sản phẩm trước.</p>}
      <ul className="grid gap-2 sm:grid-cols-2">
        {brands.map((b) => (
          <li key={b.id} className="card flex flex-wrap items-end justify-between gap-2 p-3">
            <BrandForm brand={b} />
            <form action={deleteBrand}><input type="hidden" name="id" value={b.id} /><ConfirmButton message={`Xóa thương hiệu “${b.name}”?`}>Xóa</ConfirmButton></form>
          </li>
        ))}
      </ul>
      <div className="card p-3"><BrandForm /></div>
    </div>
  );
}
