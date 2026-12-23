"use client";

/* eslint-disable @next/next/no-img-element -- ảnh banner tải lên cục bộ (/uploads), chỉ là hình thu nhỏ trong bảng quản trị */
import Link from "next/link";
import { useState, useTransition } from "react";
import { ConfirmButton } from "./ConfirmButton";
import { Icon } from "./Icon";
import { deleteBanners, setBannerActive, setBannerSort } from "@/app/admin/banner-actions";
import { bannerPosition } from "@/lib/banner-shared";

export interface BannerItem { id: number; title: string; link: string; image: string; sort: number; active: boolean; position: string }

function ActiveSwitch({ id, active }: { id: number; active: boolean }) {
  const [on, setOn] = useState(active);
  const [seen, setSeen] = useState(active);
  const [pending, start] = useTransition();
  if (active !== seen) { setSeen(active); setOn(active); }
  const toggle = () => { const next = !on; setOn(next); start(async () => { const r = await setBannerActive(id, next); if (!r.ok) setOn(!next); }); };
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={`${on ? "Ẩn" : "Hiển thị"} banner`} disabled={pending} onClick={toggle}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors disabled:opacity-60 ${on ? "bg-brand" : "bg-[var(--line)]"}`}>
      <span className={`absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${on ? "translate-x-5" : ""}`} />
    </button>
  );
}

function SortInput({ id, sort }: { id: number; sort: number }) {
  const [, start] = useTransition();
  return (
    <input type="number" min={0} max={9999} defaultValue={sort} aria-label="Số thứ tự" className="input !min-h-9 !w-16 !px-2 text-center"
      onBlur={(e) => { const n = Math.max(0, Math.min(9999, Math.trunc(Number(e.target.value)) || 0)); if (n !== sort) start(async () => { await setBannerSort(id, n); }); }} />
  );
}

/** Bảng quản lý banner: chọn nhiều, STT, hình ảnh, liên kết, bật/tắt hiển thị, sửa, xóa. */
export function BannersTable({ rows, newHref }: { rows: BannerItem[]; newHref: string }) {
  const [sel, setSel] = useState<Set<number>>(new Set());
  const allOn = rows.length > 0 && rows.every((r) => sel.has(r.id));
  const flip = (id: number) => setSel((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const toolbar = (
    <div className="card flex flex-wrap items-center gap-2 p-3">
      <Link href={newHref} className="btn btn-primary"><Icon name="plus" size={17} /> Thêm mới</Link>
      <form action={deleteBanners}>
        {[...sel].map((id) => <input key={id} type="hidden" name="id" value={id} />)}
        {sel.size === 0
          ? <button type="button" className="btn btn-outline" disabled><Icon name="trash" size={17} /> Xóa mục đã chọn</button>
          : <ConfirmButton title="Xóa các banner đã chọn" confirmLabel="Xóa vĩnh viễn" message={`Xóa vĩnh viễn ${sel.size} banner đã chọn cùng ảnh? Thao tác không thể hoàn tác.`} className="btn btn-outline text-danger"><Icon name="trash" size={17} /> Xóa mục đã chọn ({sel.size})</ConfirmButton>}
      </form>
    </div>
  );
  return (
    <div className="space-y-4">
      {toolbar}
      {rows.length === 0 ? <div className="card p-8 text-center text-muted">Chưa có banner nào ở mục này.</div> : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-line bg-surface text-xs uppercase text-muted">
              <tr>
                <th className="w-10 p-3"><input type="checkbox" aria-label="Chọn tất cả" checked={allOn} onChange={(e) => setSel(e.target.checked ? new Set(rows.map((r) => r.id)) : new Set())} className="h-4 w-4 accent-[#ff5a1f]" /></th>
                <th className="w-24 p-3">STT</th><th className="p-3">Tiêu đề</th><th className="p-3">Hình ảnh</th><th className="p-3">Vị trí</th><th className="p-3">Link</th>
                <th className="p-3 text-center">Hiển thị</th><th className="p-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="p-3"><input type="checkbox" aria-label={`Chọn ${r.title}`} checked={sel.has(r.id)} onChange={() => flip(r.id)} className="h-4 w-4 accent-[#ff5a1f]" /></td>
                  <td className="p-3"><SortInput id={r.id} sort={r.sort} /></td>
                  <td className="p-3"><Link href={`/admin/banner/${r.id}`} className="font-semibold hover:text-brand">{r.title}</Link></td>
                  <td className="p-3">
                    {r.image
                      ? <img src={r.image} alt="" className="h-14 w-28 rounded-md border border-line object-cover" />
                      : <span className="inline-flex h-14 w-28 items-center justify-center rounded-md border border-dashed border-line px-2 text-center text-xs text-muted">Slide chữ</span>}
                  </td>
                  <td className="p-3 text-muted">{bannerPosition(r.position).label}</td>
                  <td className="max-w-[240px] p-3"><span className="block truncate text-muted" title={r.link}>{r.link || "—"}</span></td>
                  <td className="p-3 text-center"><ActiveSwitch id={r.id} active={r.active} /></td>
                  <td className="p-3">
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/banner/${r.id}`} className="btn btn-outline !min-h-9 !px-3" aria-label={`Sửa ${r.title}`}><Icon name="file" size={16} /> Sửa</Link>
                      <form action={deleteBanners}><input type="hidden" name="id" value={r.id} /><ConfirmButton title="Xóa banner" confirmLabel="Xóa vĩnh viễn" message={`Xóa vĩnh viễn banner “${r.title}” cùng ảnh?`}>Xóa</ConfirmButton></form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows.length > 8 && toolbar}
    </div>
  );
}
