"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ConfirmButton } from "./ConfirmButton";
import { Icon } from "./Icon";
import { copyPage, deletePages, setPageActive, setPageSort } from "@/app/admin/content-actions";

export interface PageItem { slug: string; title: string; active: boolean; sort: number; locked: boolean; viewHref: string }

function ActiveSwitch({ slug, active, locked }: { slug: string; active: boolean; locked: boolean }) {
  const [on, setOn] = useState(active);
  const [pending, start] = useTransition();
  const [seen, setSeen] = useState(active);
  if (active !== seen) { setSeen(active); setOn(active); }
  const toggle = () => {
    const next = !on;
    setOn(next);
    start(async () => { const r = await setPageActive(slug, next); if (!r.ok) setOn(!next); });
  };
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={`${on ? "Ẩn" : "Hiển thị"} trang`} disabled={locked || pending} onClick={toggle}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-60 ${on ? "bg-brand" : "bg-[var(--line)]"}`}>
      <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
    </button>
  );
}

function SortInput({ slug, sort }: { slug: string; sort: number }) {
  const [, start] = useTransition();
  return (
    <input type="number" min={0} max={9999} defaultValue={sort} aria-label="Số thứ tự" className="input !min-h-9 !w-16 !px-2 text-center"
      onBlur={(e) => { const n = Math.max(0, Math.min(9999, Math.trunc(Number(e.target.value)) || 0)); if (n !== sort) start(async () => { await setPageSort(slug, n); }); }} />
  );
}

/** Bảng danh sách trang nội dung: chọn nhiều, bật/tắt hiển thị, sửa thứ tự, xem / sửa / sao chép / xóa. */
export function PagesTable({ rows }: { rows: PageItem[] }) {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const deletable = rows.filter((r) => !r.locked);
  const allOn = deletable.length > 0 && deletable.every((r) => sel.has(r.slug));
  const flip = (slug: string) => setSel((s) => { const n = new Set(s); if (n.has(slug)) n.delete(slug); else n.add(slug); return n; });

  return (
    <div className="space-y-4">
      <div className="card flex flex-wrap items-center gap-2 p-3">
        <Link href="/admin/noi-dung/moi" className="btn btn-primary"><Icon name="plus" size={17} /> Thêm mới</Link>
        <form action={deletePages}>
          {[...sel].map((s) => <input key={s} type="hidden" name="slug" value={s} />)}
          {sel.size === 0
            ? <button type="button" className="btn btn-outline" disabled><Icon name="trash" size={17} /> Xóa mục đã chọn</button>
            : <ConfirmButton title="Xóa các trang đã chọn" confirmLabel="Xóa vĩnh viễn" message={`Xóa vĩnh viễn ${sel.size} trang đã chọn? Thao tác không thể hoàn tác.`} className="btn btn-outline text-danger"><Icon name="trash" size={17} /> Xóa mục đã chọn ({sel.size})</ConfirmButton>}
        </form>
      </div>

      {rows.length === 0 ? <div className="card p-8 text-center text-muted">Chưa có trang nội dung nào.</div> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-surface text-xs uppercase text-muted">
              <tr>
                <th className="w-10 p-3"><input type="checkbox" aria-label="Chọn tất cả" checked={allOn} disabled={deletable.length === 0} onChange={(e) => setSel(e.target.checked ? new Set(deletable.map((r) => r.slug)) : new Set())} className="h-4 w-4 accent-[#ff5a1f]" /></th>
                <th className="w-24 p-3">STT</th><th className="p-3">Tiêu đề</th><th className="p-3 text-center">Hiển thị</th><th className="p-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.slug}>
                  <td className="p-3"><input type="checkbox" aria-label={`Chọn ${r.title}`} checked={sel.has(r.slug)} disabled={r.locked} onChange={() => flip(r.slug)} className="h-4 w-4 accent-[#ff5a1f]" /></td>
                  <td className="p-3"><SortInput slug={r.slug} sort={r.sort} /></td>
                  <td className="p-3">
                    <Link href={`/admin/noi-dung/${r.slug}`} className="font-semibold hover:text-brand">{r.title}</Link>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      <Link href={r.viewHref} target="_blank" className="inline-flex items-center gap-1 text-brand hover:underline"><Icon name="eye" size={15} /> View</Link>
                      <Link href={`/admin/noi-dung/${r.slug}`} className="inline-flex items-center gap-1 text-brand hover:underline"><Icon name="file" size={15} /> Edit</Link>
                      <form action={copyPage} className="inline"><input type="hidden" name="slug" value={r.slug} /><button type="submit" className="inline-flex items-center gap-1 text-brand hover:underline"><Icon name="share" size={15} /> Copy</button></form>
                    </div>
                    <span className="text-xs text-muted">{r.viewHref}</span>
                  </td>
                  <td className="p-3 text-center"><ActiveSwitch slug={r.slug} active={r.active} locked={r.locked} /></td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/noi-dung/${r.slug}`} className="btn btn-outline !min-h-9 !px-3">Sửa</Link>
                      {!r.locked && (
                        <form action={deletePages}><input type="hidden" name="slug" value={r.slug} /><ConfirmButton title="Xóa trang" confirmLabel="Xóa vĩnh viễn" message={`Xóa vĩnh viễn “${r.title}”?`}>Xóa</ConfirmButton></form>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
