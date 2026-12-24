/* eslint-disable @next/next/no-img-element -- ảnh Cloudinary đã tối ưu sẵn */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { PageTitle } from "@/components/admin/PageTitle";
import { CmsForm } from "@/components/cms/CmsForm";
import { FieldInput, type Options } from "@/components/cms/FieldInput";
import { NotConfigured } from "@/components/cms/NotConfigured";
import { requireAdmin } from "@/lib/auth";
import { listRows } from "@/lib/cms/content";
import { firebaseEnabled } from "@/lib/cms/firebase";
import { COLLECTIONS } from "@/lib/cms/schema";
import { deleteRecord, importDefaults } from "../actions";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ sua?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: COLLECTIONS[(await params).slug]?.label };
}

export default async function ListPage({ params, searchParams }: Props) {
  await requireAdmin();
  const [{ slug }, { sua }] = await Promise.all([params, searchParams]);
  if (!Object.hasOwn(COLLECTIONS, slug)) notFound();
  const col = COLLECTIONS[slug];
  if (!firebaseEnabled()) return <NotConfigured />;

  const rows = await listRows(slug);
  const refs = [...new Set(col.fields.flatMap((f) => (f.ref ? [f.ref] : [])))];
  const options: Options = Object.fromEntries(await Promise.all(refs.map(async (r) => [
    r, (await listRows(r)).map((x) => ({ id: x.id, label: String(x[COLLECTIONS[r].title]) })),
  ] as const)));
  const current = rows.find((r) => r.id === sua);
  const nextSort = Math.max(0, ...rows.map((r) => Number(r.sort) || 0)) + 10;
  const refName = (row: (typeof rows)[number]) => col.fields.flatMap((f) => (f.ref ? [options[f.ref].find((o) => o.id === row[f.name])?.label] : [])).filter(Boolean).join(", ");

  return (
    <div className="space-y-4">
      <PageTitle title={col.label} desc={col.desc}>
        {current && <Link href={`/admin/${slug}`} className="btn btn-outline">+ Thêm mới</Link>}
      </PageTitle>
      {rows.length === 0 && (
        <form action={importDefaults} className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <input type="hidden" name="list" value={slug} />
          <p className="text-sm text-muted">Chưa có dữ liệu trong CMS. Nhập nội dung mẫu đang hiển thị trên website để sửa tiếp.</p>
          <button type="submit" className="btn btn-primary">Nhập nội dung đang có</button>
        </form>
      )}
      <div className="grid items-start gap-4 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_420px]">
        <ul className="space-y-2">
          {rows.map((r) => (
            <li key={r.id} className="card flex flex-wrap items-center gap-3 p-3">
              {r.image ? <img src={String(r.image)} alt="" className="h-14 w-20 rounded-lg object-contain" /> : null}
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{String(r[col.title])}</p>
                <p className="truncate text-xs text-muted">{[refName(r), r.active === false ? "Đang ẩn" : ""].filter(Boolean).join(" · ")}</p>
              </div>
              <Link href={`/admin/${slug}?sua=${r.id}`} className="btn btn-outline !min-h-9 !px-3">Sửa</Link>
              <form action={deleteRecord}>
                <input type="hidden" name="list" value={slug} />
                <input type="hidden" name="id" value={r.id} />
                <ConfirmButton message={`Xoá “${String(r[col.title])}”?`}>Xoá</ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
        <CmsForm key={current?.id ?? `new-${rows.length}`} kind="record">
          <h2 className="font-bold text-navy">{current ? "Sửa" : "Thêm mới"}</h2>
          <input type="hidden" name="list" value={slug} />
          <input type="hidden" name="id" value={current?.id ?? ""} />
          {col.fields.map((f) => (
            <FieldInput key={f.name} field={f} options={options} value={current ? current[f.name] : f.name === "sort" ? nextSort : undefined} />
          ))}
        </CmsForm>
      </div>
    </div>
  );
}
