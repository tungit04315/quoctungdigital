import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { getCategories, categoryLevel, categoryPath } from "@/lib/queries";
import { getDb } from "@/lib/db";
import { CategoryForm, type ParentOption } from "@/components/admin/AdminForms";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Icon } from "@/components/admin/Icon";
import { deleteCategory } from "@/app/admin/actions";

type Props = { params: Promise<{ cap: string }>; searchParams: Promise<{ error?: string; edit?: string; parent?: string; q?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { cap } = await params;
  return { title: `Danh mục ${cap.replace("cap-", "cấp ")}` };
}

const ERRORS: Record<string, string> = {
  inuse: "Không thể xóa vì vẫn còn sản phẩm thuộc danh mục này. Hãy chuyển hoặc xóa sản phẩm trước.",
  haschildren: "Không thể xóa vì danh mục này còn danh mục con. Hãy xóa hoặc chuyển danh mục con trước.",
};

export default async function AdminCategoryLevel({ params, searchParams }: Props) {
  await requireAdmin();
  const { cap } = await params;
  const m = /^cap-([123])$/.exec(cap);
  if (!m) notFound();
  const level = Number(m[1]) as 1 | 2 | 3;
  const sp = await searchParams;

  const all = getCategories();
  const byId = new Map(all.map((c) => [c.id, c]));
  const q = (sp.q ?? "").trim().slice(0, 60).toLowerCase();
  const parentFilter = parseInt(sp.parent ?? "", 10) || 0;

  const counts = new Map<number, number>();
  for (const r of getDb().prepare("SELECT category_id AS id, COUNT(*) AS n FROM products GROUP BY category_id").all() as { id: number; n: number }[]) counts.set(r.id, r.n);
  const childCounts = new Map<number, number>();
  for (const c of all) if (c.parent_id != null) childCounts.set(c.parent_id, (childCounts.get(c.parent_id) ?? 0) + 1);

  const label = (c: (typeof all)[number]) => categoryPath(c, byId).map((x) => x.name).join(" › ");
  const parents: ParentOption[] = level === 1 ? [] : all.filter((c) => categoryLevel(c, byId) === level - 1).map((c) => ({ id: c.id, label: label(c) }));
  const rows = all
    .filter((c) => categoryLevel(c, byId) === level)
    .filter((c) => !parentFilter || c.parent_id === parentFilter)
    .filter((c) => !q || c.name.toLowerCase().includes(q))
    .sort((a, b) => (a.parent_id ?? 0) - (b.parent_id ?? 0) || a.sort - b.sort || a.id - b.id);

  const editId = parseInt(sp.edit ?? "", 10) || 0;
  const editing = editId ? all.find((c) => c.id === editId && categoryLevel(c, byId) === level) : undefined;
  const noParents = level > 1 && parents.length === 0;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-navy">Danh mục cấp {level} <span className="text-base font-semibold text-muted">({rows.length})</span></h1>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Chuyển cấp danh mục">
          {[1, 2, 3].map((l) => (
            <Link key={l} href={`/admin/danh-muc/cap-${l}`} aria-current={l === level ? "page" : undefined} className={`btn !min-h-9 !px-3 text-sm ${l === level ? "btn-primary" : "btn-outline"}`}>Cấp {l}</Link>
          ))}
        </div>
      </div>
      <p className="text-sm text-muted">
        {level === 1 && "Cấp 1 hiển thị ở thanh menu chính của website (ví dụ: Điện thoại, Smartwatch)."}
        {level === 2 && "Cấp 2 là tiêu đề cột trong menu xổ xuống (ví dụ: Apple Watch, Galaxy Watch)."}
        {level === 3 && "Cấp 3 là các mục trong cột (ví dụ: Apple Watch Ultra). Sản phẩm gắn vào danh mục cấp 3 sẽ hiện ở menu bung bên phải."}
      </p>
      {sp.error && ERRORS[sp.error] && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-danger">{ERRORS[sp.error]}</p>}

      <section id="form" aria-label={editing ? "Sửa danh mục" : "Thêm danh mục"} className="space-y-2">
        <h2 className="font-extrabold">{editing ? `Sửa: ${editing.name}` : `Thêm danh mục cấp ${level}`}</h2>
        {noParents ? (
          <p className="card p-4 text-sm text-muted">Chưa có danh mục cấp {level - 1}. Hãy <Link href={`/admin/danh-muc/cap-${level - 1}`} className="font-semibold text-brand">tạo danh mục cấp {level - 1}</Link> trước.</p>
        ) : (
          <>
            <CategoryForm key={editing?.id ?? "new"} category={editing} level={level} parents={parents} />
            {editing && <Link href={`/admin/danh-muc/cap-${level}`} className="text-sm font-semibold text-brand">← Hủy sửa, quay lại thêm mới</Link>}
          </>
        )}
      </section>

      <form className="card flex flex-wrap items-end gap-3 p-3" role="search">
        <div className="min-w-48 flex-1">
          <label htmlFor="dm-q" className="label">Tìm danh mục</label>
          <input id="dm-q" name="q" defaultValue={sp.q ?? ""} placeholder="Tìm kiếm" className="input !min-h-10" />
        </div>
        {level > 1 && (
          <div className="min-w-48 flex-1">
            <label htmlFor="dm-p" className="label">Danh mục cấp {level - 1}</label>
            <select id="dm-p" name="parent" defaultValue={parentFilter || ""} className="input !min-h-10">
              <option value="">Tất cả</option>
              {parents.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </div>
        )}
        <button className="btn btn-dark !min-h-10" type="submit"><Icon name="search" size={16} /> Lọc</button>
      </form>

      {rows.length === 0 ? <div className="card p-8 text-center text-muted">Chưa có danh mục cấp {level}.</div> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-surface text-xs uppercase text-muted">
              <tr><th className="p-3">STT</th><th className="p-3">Tiêu đề</th>{level > 1 && <th className="p-3">Thuộc</th>}<th className="p-3 text-right">{level === 3 ? "Sản phẩm" : "Danh mục con"}</th><th className="p-3">Trạng thái</th><th className="p-3" /></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((c) => {
                const parent = c.parent_id != null ? byId.get(c.parent_id) : undefined;
                return (
                  <tr key={c.id}>
                    <td className="p-3 text-muted">{c.sort}</td>
                    <td className="p-3">
                      <span className="font-semibold">{c.name}</span>{!!c.is_new && <span className="adm-badge ml-2" data-tone="danger">Mới</span>}
                      <span className="block text-xs text-muted">/danh-muc/{c.slug}</span>
                    </td>
                    {level > 1 && <td className="p-3 text-muted">{parent ? label(parent) : "—"}</td>}
                    <td className="p-3 text-right font-semibold">{level === 3 ? (counts.get(c.id) ?? 0) : (childCounts.get(c.id) ?? 0)}{level < 3 && (counts.get(c.id) ?? 0) > 0 && <span className="block text-xs font-normal text-muted">+{counts.get(c.id)} sản phẩm</span>}</td>
                    <td className="p-3">{c.active ? <span className="adm-badge" data-tone="ok">Hiển thị</span> : <span className="adm-badge">Ẩn</span>}</td>
                    <td className="p-3">
                      <div className="flex justify-end gap-2">
                        <Link href={`/admin/danh-muc/cap-${level}?edit=${c.id}#form`} className="btn btn-outline !min-h-9 !px-3">Sửa</Link>
                        <form action={deleteCategory}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="level" value={level} /><ConfirmButton title="Xóa danh mục" confirmLabel="Xóa" message={`Xóa danh mục “${c.name}”?`}>Xóa</ConfirmButton></form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
