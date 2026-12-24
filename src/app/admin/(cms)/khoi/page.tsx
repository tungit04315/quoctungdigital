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
      <form action={setBlockLayout} className="card space-y-2 p-4" key={JSON.stringify(rows)}>
        {rows.map((r) => (
          <div key={r.n} className="flex flex-wrap items-center gap-3 border-b border-line pb-2">
            <input type="number" name={`order_${r.n}`} defaultValue={r.order} className="input !w-24" aria-label={`Thứ tự ${BLOCKS[r.n]}`} />
            <label className="flex flex-1 items-center gap-2 text-sm font-semibold"><input type="checkbox" name={`show_${r.n}`} defaultChecked={r.show} /> {BLOCKS[r.n]}</label>
            <Link href={`/admin/khoi/${r.n}`} className="btn btn-outline !min-h-9 !px-3">Sửa nội dung</Link>
          </div>
        ))}
        <button type="submit" className="btn btn-primary">Lưu thứ tự và ẩn/hiện</button>
      </form>
      <div className="card flex flex-wrap gap-3 p-4">
        {FIXED_BLOCKS.map((n) => <Link key={n} href={`/admin/khoi/${n}`} className="btn btn-outline">Sửa {BLOCKS[n].toLowerCase()}</Link>)}
      </div>
    </div>
  );
}
