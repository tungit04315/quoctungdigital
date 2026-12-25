import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/PageTitle";
import { requireAdmin } from "@/lib/auth";
import { listRows } from "@/lib/cms/content";
import { firebaseEnabled } from "@/lib/cms/firebase";
import { loadOptions } from "@/lib/cms/options";
import { COLLECTIONS } from "@/lib/cms/schema";
import { NotConfigured } from "./NotConfigured";
import { RecordForm } from "./RecordForm";

/** Trang thêm mới (không có id) hoặc sửa một mục. */
export async function RecordPage({ slug, id }: { slug: string; id?: string }) {
  await requireAdmin();
  if (!Object.hasOwn(COLLECTIONS, slug)) notFound();
  if (!firebaseEnabled()) return <NotConfigured />;
  const col = COLLECTIONS[slug];
  const [rows, options] = await Promise.all([listRows(slug), loadOptions(col.fields)]);
  const current = rows.find((r) => r.id === id);
  if (id && !current) notFound();
  // Mục menu không thể làm cha của chính nó.
  if (slug === "menu" && id) options.menu = options.menu.filter((o) => o.id !== id);
  const values = current ?? { sort: Math.max(0, ...rows.map((r) => Number(r.sort) || 0)) + 10 };
  return (
    <div className="space-y-4">
      <PageTitle title={`${current ? "Sửa" : "Thêm mới"}: ${col.label.toLowerCase()}`} desc={current ? String(current[col.title]) : col.desc} />
      <RecordForm key={id ?? "new"} slug={slug} id={id ?? ""} fields={col.fields} values={values} options={options} />
    </div>
  );
}
