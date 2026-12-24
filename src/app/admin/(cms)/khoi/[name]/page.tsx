/* eslint-disable @next/next/no-img-element -- ảnh Cloudinary đã tối ưu sẵn */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/PageTitle";
import { CmsForm } from "@/components/cms/CmsForm";
import { ACCEPT } from "@/components/cms/FieldInput";
import { NotConfigured } from "@/components/cms/NotConfigured";
import { requireAdmin } from "@/lib/auth";
import { blockFields, blockLists } from "@/lib/cms/blocks-info";
import { db, firebaseEnabled } from "@/lib/cms/firebase";
import { BLOCKS, COLLECTIONS } from "@/lib/cms/schema";

type Props = { params: Promise<{ name: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: BLOCKS[(await params).name] };
}

export default async function BlockEdit({ params }: Props) {
  await requireAdmin();
  const { name } = await params;
  if (!Object.hasOwn(BLOCKS, name)) notFound();
  if (!firebaseEnabled()) return <NotConfigured />;
  const data = (await db().collection("blocks").doc(name).get()).data();
  const saved = new Map<string, string>(data?.json ? JSON.parse(data.json) : []);
  const fields = blockFields(name);
  return (
    <div className="space-y-4">
      <PageTitle title={BLOCKS[name]} desc="Sửa trực tiếp chữ và ảnh. Để trống ô chữ sẽ trở về nội dung gốc. Ảnh tải lên: tổng tối đa 4 MB mỗi lần lưu.">
        <Link href="/admin/khoi" className="btn btn-outline">← Danh sách khối</Link>
      </PageTitle>
      {blockLists(name).map((l) => (
        <p key={l} className="card p-3 text-sm">Phần danh sách của khối này được thêm / sửa / xoá tại <Link href={`/admin/${l}`} className="font-semibold text-brand">{COLLECTIONS[l].label}</Link>.</p>
      ))}
      <CmsForm kind="block" key={JSON.stringify([...saved])}>
        <input type="hidden" name="block" value={name} />
        <input type="hidden" name="count" value={fields.length} />
        {fields.map((f, i) => (
          <div key={f.value}>
            <input type="hidden" name={`o${i}`} value={f.value} />
            <input type="hidden" name={`k${i}`} value={f.image ? "image" : "text"} />
            {f.image ? (
              <div className="flex flex-wrap items-center gap-3">
                <img src={saved.get(f.value) ?? f.value} alt="" className="h-16 w-24 rounded-lg bg-slate-200 object-contain" />
                <input type="file" name={`v${i}`} accept={ACCEPT} className="input !w-auto" aria-label={`Ảnh ${i + 1}`} />
                {saved.has(f.value) && <label className="flex items-center gap-2 text-sm"><input type="checkbox" name={`r${i}`} /> Dùng lại ảnh gốc</label>}
              </div>
            ) : (
              <textarea name={`v${i}`} className="input" rows={f.value.length > 90 ? 3 : 1} defaultValue={saved.get(f.value) ?? f.value} aria-label={f.value} />
            )}
          </div>
        ))}
      </CmsForm>
    </div>
  );
}
