import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/PageTitle";
import { ListTable, type ListRow } from "@/components/cms/ListTable";
import { NotConfigured } from "@/components/cms/NotConfigured";
import { requireAdmin } from "@/lib/auth";
import { listRows } from "@/lib/cms/content";
import { firebaseEnabled } from "@/lib/cms/firebase";
import { loadOptions } from "@/lib/cms/options";
import { COLLECTIONS, DETAIL_PATHS, type Field } from "@/lib/cms/schema";
import { importDefaults } from "../actions";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: COLLECTIONS[(await params).slug]?.label };
}

// Cột hiển thị riêng của từng danh sách (ngoài STT, ảnh, tiêu đề, trạng thái).
const COLUMNS: Record<string, string[]> = {
  menu: ["href", "parent", "inHeader"], services: ["desc"], projects: ["desc"], packages: ["group", "price"],
  posts: ["category", "date"], customers: ["note"],
};

export default async function ListPage({ params }: Props) {
  await requireAdmin();
  const { slug } = await params;
  if (!Object.hasOwn(COLLECTIONS, slug)) notFound();
  if (!firebaseEnabled()) return <NotConfigured />;
  const col = COLLECTIONS[slug];
  const [rows, options] = await Promise.all([listRows(slug), loadOptions(col.fields)]);
  const fields = (COLUMNS[slug] ?? []).map((n) => col.fields.find((f) => f.name === n)!);
  const cell = (f: Field, v: unknown) =>
    f.type === "ref" ? options[f.ref!].find((o) => o.id === v)?.label ?? ""
      : f.type === "bool" ? (v ? "Có" : "Không")
      : f.type === "date" ? String(v ?? "").split("-").reverse().join("/")
      : String(v ?? "").slice(0, 80);
  const list: ListRow[] = rows.map((r) => ({
    id: r.id, title: String(r[col.title] ?? ""), image: String(r.image ?? ""), cells: fields.map((f) => cell(f, r[f.name])),
    active: r.active !== false, sort: Number(r.sort) || 0, viewHref: DETAIL_PATHS[slug] && r.active !== false ? `/${DETAIL_PATHS[slug]}/${r.id}` : "",
  }));

  return (
    <div className="space-y-4">
      <PageTitle title={`${col.label} (${rows.length})`} desc={col.desc} />
      {rows.length === 0 && (
        <form action={importDefaults} className="card flex flex-wrap items-center justify-between gap-3 p-4">
          <input type="hidden" name="list" value={slug} />
          <p className="text-sm text-muted">Chưa có dữ liệu trong CMS. Nhập nội dung đang hiển thị trên website để sửa tiếp.</p>
          <button type="submit" className="btn btn-primary">Nhập nội dung đang có</button>
        </form>
      )}
      <ListTable slug={slug} rows={list} columns={fields.map((f) => f.label)} hasImage={col.fields.some((f) => f.type === "image")} hasSort={col.fields.some((f) => f.name === "sort")} />
    </div>
  );
}
