import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { Coupon } from "@/lib/queries";
import { formatDate, formatVnd } from "@/lib/format";
import { CouponForm } from "@/components/admin/AdminForms";
import Link from "next/link";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { deleteCoupon, toggleCoupon } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Mã giảm giá" };

export default async function AdminPromotions() {
  await requireAdmin();
  const coupons = getDb().prepare("SELECT * FROM coupons ORDER BY id DESC").all() as Coupon[];
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-extrabold text-navy">Mã giảm giá</h1>
      <p className="-mt-5 text-sm text-muted">Giá khuyến mãi theo từng sản phẩm được đặt trong trang <b>Sản phẩm</b> (giá khuyến mãi + ngày kết thúc).</p>

      <section className="space-y-3" aria-labelledby="cp">
        <h2 id="cp" className="text-lg font-extrabold">Mã giảm giá</h2>
        {coupons.length === 0 ? <p className="card p-4 text-sm text-muted">Chưa có mã giảm giá.</p> : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-line bg-surface text-xs uppercase text-muted"><tr><th className="p-3">Mã</th><th className="p-3">Giảm</th><th className="p-3">Điều kiện</th><th className="p-3">Hiệu lực</th><th className="p-3">Đã dùng</th><th className="p-3" /></tr></thead>
              <tbody className="divide-y divide-line">
                {coupons.map((c) => (
                  <tr key={c.id} className={c.active ? "" : "opacity-60"}>
                    <td className="p-3 font-bold tracking-wider">{c.code}</td>
                    <td className="p-3">{c.type === "percent" ? `${c.value}%${c.max_discount ? ` (tối đa ${formatVnd(c.max_discount)})` : ""}` : formatVnd(c.value)}</td>
                    <td className="p-3 text-muted">{c.min_order ? `Từ ${formatVnd(c.min_order)}` : "Không"}</td>
                    <td className="p-3 text-muted">{c.starts_at ? formatDate(c.starts_at).split(",")[0] : "—"} → {c.ends_at ? formatDate(c.ends_at).split(",")[0] : "—"}</td>
                    <td className="p-3">{c.used}{c.max_uses ? `/${c.max_uses}` : ""}</td>
                    <td className="p-3">
                      <div className="flex justify-end gap-2">
                        <form action={toggleCoupon}><input type="hidden" name="id" value={c.id} /><button className="btn btn-outline !min-h-9 !px-3" type="submit">{c.active ? "Tắt" : "Bật"}</button></form>
                        <form action={deleteCoupon}><input type="hidden" name="id" value={c.id} /><ConfirmButton message={`Xóa mã ${c.code}?`}>Xóa</ConfirmButton></form>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <h3 className="pt-2 font-bold">Tạo / cập nhật mã</h3>
        <CouponForm />
      </section>

      <section className="card flex flex-wrap items-center justify-between gap-3 p-4" aria-labelledby="bn">
        <div>
          <h2 id="bn" className="text-lg font-extrabold">Banner trang chủ</h2>
          <p className="text-sm text-muted">Slideshow và hai banner bên phải đã chuyển sang mục <b>Banner &amp; slideshow</b> (quản lý bằng ảnh, kéo-thả, bật/tắt, sắp xếp).</p>
        </div>
        <Link href="/admin/banner" className="btn btn-primary">Mở quản lý banner</Link>
      </section>
    </div>
  );
}
