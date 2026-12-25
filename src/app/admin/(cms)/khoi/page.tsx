import type { Metadata } from "next";
import Link from "next/link";
import { PageTitle } from "@/components/admin/PageTitle";
import { NotConfigured } from "@/components/cms/NotConfigured";
import { requireAdmin } from "@/lib/auth";
import { db, firebaseEnabled } from "@/lib/cms/firebase";
import { BLOCKS, FIXED_BLOCKS } from "@/lib/cms/schema";
import { SECTIONS } from "@/components/home/blocks";
import { setBlockLayout } from "../actions";

export const metadata: Metadata = { title: "Khối & nội dung" };

export default async function BlockList() {
  await requireAdmin();
  if (!firebaseEnabled()) return <NotConfigured />;
  const saved = Object.fromEntries((await db().collection("blocks").get()).docs.map((d) => [d.id, d.data()]));
  const rows = Object.keys(SECTIONS)
    .filter((n) => !FIXED_BLOCKS.includes(n))
    .map((n, i) => ({ n, order: Number(saved[n]?.order ?? (i + 1) * 10), show: !saved[n]?.hidden }))
    .sort((a, b) => a.order - b.order);
  return (
    <div className="space-y-4">
      <PageTitle title="Khối & nội dung" desc="Số thứ tự nhỏ đứng trước. Bỏ chọn để ẩn khối khỏi trang chủ." />
      <form action={setBlockLayout} key={JSON.stringify(rows)} className="space-y-4">
        <div className="card flex flex-wrap items-center gap-2 p-3"><button type="submit" className="btn btn-primary">Lưu thứ tự và ẩn/hiện</button></div>
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-line bg-surface text-xs uppercase text-muted"><tr><th className="w-28 p-3">STT</th><th className="p-3">Khối</th><th className="p-3 text-center">Hiển thị</th><th className="p-3 text-right">Thao tác</th></tr></thead>
            <tbody className="divide-y divide-line">
              {rows.map((r) => (
                <tr key={r.n}>
                  <td className="p-3"><input type="number" name={`order_${r.n}`} defaultValue={r.order} className="input !min-h-9 !w-20 !px-2 text-center" aria-label={`Thứ tự ${BLOCKS[r.n]}`} /></td>
                  <td className="p-3 font-semibold">{BLOCKS[r.n]}</td>
                  <td className="p-3 text-center"><input type="checkbox" name={`show_${r.n}`} defaultChecked={r.show} className="h-4 w-4" aria-label={`Hiển thị ${BLOCKS[r.n]}`} /></td>
                  <td className="p-3 text-right"><Link href={`/admin/khoi/${r.n}`} className="btn btn-outline !min-h-9 !px-3">Sửa nội dung</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </form>
      <div className="card flex flex-wrap gap-3 p-4">
        {FIXED_BLOCKS.map((n) => <Link key={n} href={`/admin/khoi/${n}`} className="btn btn-outline">Sửa {BLOCKS[n].toLowerCase()}</Link>)}
      </div>
    </div>
  );
}
