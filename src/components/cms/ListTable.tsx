/* eslint-disable @next/next/no-img-element -- ảnh Cloudinary đã tối ưu sẵn */
"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Icon } from "@/components/admin/Icon";
import { copyRecord, deleteRecords, setRecordActive, setRecordSort } from "@/app/admin/(cms)/actions";

export interface ListRow { id: string; title: string; image: string; cells: string[]; active: boolean; sort: number; viewHref: string }

function ActiveSwitch({ slug, row }: { slug: string; row: ListRow }) {
  const [on, setOn] = useState(row.active);
  const [seen, setSeen] = useState(row.active);
  const [pending, start] = useTransition();
  if (row.active !== seen) { setSeen(row.active); setOn(row.active); }
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={`Hiển thị ${row.title}`} disabled={pending}
      onClick={() => { const next = !on; setOn(next); start(async () => { const r = await setRecordActive(slug, row.id, next); if (!r.ok) setOn(!next); }); }}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-60 ${on ? "bg-brand" : "bg-[var(--line)]"}`}>
      <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
    </button>
  );
}

function SortInput({ slug, row }: { slug: string; row: ListRow }) {
  const [, start] = useTransition();
  return (
    <input key={row.sort} type="number" min={0} max={99999} defaultValue={row.sort} aria-label={`Số thứ tự ${row.title}`} className="input !min-h-9 !w-20 !px-2 text-center"
      onBlur={(e) => { const n = Math.trunc(Number(e.target.value)) || 0; if (n !== row.sort) start(async () => { await setRecordSort(slug, row.id, n); }); }} />
  );
}

/** Bảng danh sách: tìm kiếm, chọn nhiều, thứ tự, bật/tắt, xem / sửa / sao chép / xoá. */
export function ListTable({ slug, rows, columns, hasImage, hasSort }: { slug: string; rows: ListRow[]; columns: string[]; hasImage: boolean; hasSort: boolean }) {
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Set<string>>(new Set());
  const norm = (s: string) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();
  const shown = rows.filter((r) => norm(`${r.title} ${r.cells.join(" ")}`).includes(norm(q.trim())));
  const picked = shown.filter((r) => sel.has(r.id));
  const flip = (id: string) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });

  return (
    <div className="space-y-4">
      <div className="card p-3">
        <label className="relative block">
          <Icon name="search" size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
          <input className="input !pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm kiếm…" aria-label="Tìm trong danh sách" />
        </label>
      </div>
      <div className="card flex flex-wrap items-center gap-2 p-3">
        <Link href={`/admin/${slug}/moi`} className="btn btn-primary"><Icon name="plus" size={17} /> Thêm mới</Link>
        <form action={deleteRecords}>
          <input type="hidden" name="list" value={slug} />
          {picked.map((r) => <input key={r.id} type="hidden" name="id" value={r.id} />)}
          {picked.length === 0
            ? <button type="button" className="btn btn-outline" disabled><Icon name="trash" size={17} /> Xoá mục đã chọn</button>
            : <ConfirmButton key={picked.map((r) => r.id).join()} title="Xoá các mục đã chọn" confirmLabel="Xoá vĩnh viễn" message={`Xoá vĩnh viễn ${picked.length} mục đã chọn?`} className="btn btn-outline text-danger"><Icon name="trash" size={17} /> Xoá mục đã chọn ({picked.length})</ConfirmButton>}
        </form>
      </div>

      {shown.length === 0 ? <div className="card p-8 text-center text-muted">{rows.length ? "Không tìm thấy mục phù hợp." : "Chưa có mục nào."}</div> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-surface text-xs uppercase text-muted">
              <tr>
                <th className="w-10 p-3"><input type="checkbox" aria-label="Chọn tất cả" checked={picked.length === shown.length} onChange={(e) => setSel(new Set(e.target.checked ? shown.map((r) => r.id) : []))} className="h-4 w-4" /></th>
                {hasSort && <th className="w-24 p-3">STT</th>}
                {hasImage && <th className="w-28 p-3">Hình ảnh</th>}
                <th className="p-3">Tiêu đề</th>
                {columns.map((c) => <th key={c} className="p-3">{c}</th>)}
                <th className="p-3 text-center">Hiển thị</th><th className="p-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {shown.map((r) => (
                <tr key={r.id}>
                  <td className="p-3"><input type="checkbox" aria-label={`Chọn ${r.title}`} checked={sel.has(r.id)} onChange={() => flip(r.id)} className="h-4 w-4" /></td>
                  {hasSort && <td className="p-3"><SortInput slug={slug} row={r} /></td>}
                  {hasImage && <td className="p-3">{r.image ? <img src={r.image} alt="" className="h-12 w-20 rounded-lg object-contain" /> : <span className="text-xs text-muted">Chưa có</span>}</td>}
                  <td className="p-3">
                    <Link href={`/admin/${slug}/${r.id}`} className="font-semibold hover:text-brand">{r.title}</Link>
                    <div className="mt-1 flex gap-4">
                      {r.viewHref && <Link href={r.viewHref} target="_blank" className="inline-flex items-center gap-1 text-brand hover:underline"><Icon name="eye" size={15} /> Xem</Link>}
                      <form action={copyRecord}><input type="hidden" name="list" value={slug} /><input type="hidden" name="id" value={r.id} /><button type="submit" className="inline-flex items-center gap-1 text-brand hover:underline"><Icon name="share" size={15} /> Sao chép</button></form>
                    </div>
                  </td>
                  {r.cells.map((c, i) => <td key={i} className="p-3 text-muted">{c || "—"}</td>)}
                  <td className="p-3 text-center"><ActiveSwitch slug={slug} row={r} /></td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/${slug}/${r.id}`} className="btn btn-outline !min-h-9 !px-3">Sửa</Link>
                      <form action={deleteRecords}><input type="hidden" name="list" value={slug} /><input type="hidden" name="id" value={r.id} /><ConfirmButton message={`Xoá “${r.title}”?`}>Xoá</ConfirmButton></form>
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
