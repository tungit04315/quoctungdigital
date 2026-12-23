import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatVnd } from "@/lib/format";
import { Pagination } from "@/components/Section";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Icon } from "@/components/admin/Icon";
import { deleteProduct } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Sản phẩm" };
type Props = { searchParams: Promise<{ q?: string; page?: string; saved?: string; deleted?: string }> };
const PER = 25;

interface Row { id: number; name: string; code: string; active: number; category: string; brand: string; min_price: number; stock: number; variants: number }

export default async function AdminProducts({ searchParams }: Props) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 60);
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);
  const db = getDb();
  const like = `%${q.replace(/[%_]/g, "")}%`;
  const where = q ? "WHERE (p.name LIKE ? OR p.code LIKE ?)" : "";
  const args = q ? [like, like] : [];
  const total = (db.prepare(`SELECT COUNT(*) AS n FROM products p ${where}`).get(...args) as { n: number }).n;
  const pages = Math.max(1, Math.ceil(total / PER));
  const rows = db.prepare(
    `SELECT p.id, p.name, p.code, p.active, c.name AS category, b.name AS brand,
            COALESCE(MIN(COALESCE(v.sale_price, v.price)),0) AS min_price, COALESCE(SUM(v.stock),0) AS stock, COUNT(v.id) AS variants
     FROM products p JOIN categories c ON c.id = p.category_id JOIN brands b ON b.id = p.brand_id LEFT JOIN variants v ON v.product_id = p.id
     ${where} GROUP BY p.id ORDER BY p.id DESC LIMIT ? OFFSET ?`,
  ).all(...args, PER, (Math.min(page, pages) - 1) * PER) as Row[];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy">Sản phẩm <span className="text-base font-semibold text-muted">({total})</span></h1>
        <Link href="/admin/san-pham/moi" className="btn btn-primary"><Icon name="plus" size={17} /> Thêm sản phẩm</Link>
      </div>
      {sp.saved && <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-ok">Đã lưu sản phẩm.</p>}
      {sp.deleted && <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-ok">Đã xóa sản phẩm.</p>}
      <form className="card flex gap-3 p-3" role="search">
        <input name="q" defaultValue={q} placeholder="Tìm theo tên hoặc mã sản phẩm" className="input !min-h-10 flex-1" aria-label="Tìm sản phẩm" />
        <button className="btn btn-dark !min-h-10" type="submit">Tìm</button>
      </form>
      {rows.length === 0 ? <div className="card p-8 text-center text-muted">Không có sản phẩm.</div> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-surface text-xs uppercase text-muted"><tr><th className="p-3">Sản phẩm</th><th className="p-3">Danh mục</th><th className="p-3 text-right">Giá thấp nhất</th><th className="p-3 text-right">Tồn kho</th><th className="p-3">Trạng thái</th><th className="p-3" /></tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((p) => (
                <tr key={p.id}>
                  <td className="p-3"><Link href={`/admin/san-pham/${p.id}`} className="font-semibold hover:text-brand">{p.name}</Link><span className="block text-xs text-muted">{p.code ? `Mã ${p.code} · ` : ""}{p.brand} · {p.variants} phiên bản</span></td>
                  <td className="p-3 text-muted">{p.category}</td>
                  <td className="p-3 text-right font-semibold">{formatVnd(p.min_price)}</td>
                  <td className={`p-3 text-right font-semibold ${p.stock === 0 ? "text-danger" : ""}`}>{p.stock}</td>
                  <td className="p-3">{p.active ? <span className="adm-badge" data-tone="ok">Đang bán</span> : <span className="adm-badge">Ẩn</span>}</td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/san-pham/${p.id}`} className="btn btn-outline !min-h-9 !px-3">Sửa</Link>
                      <form action={deleteProduct}><input type="hidden" name="id" value={p.id} /><ConfirmButton title="Xóa sản phẩm" confirmLabel="Xóa vĩnh viễn" message={`Xóa vĩnh viễn “${p.name}”? Đơn hàng cũ vẫn giữ nguyên thông tin.`}>Xóa</ConfirmButton></form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={Math.min(page, pages)} pages={pages} basePath="/admin/san-pham" params={{ q }} />
    </div>
  );
}
