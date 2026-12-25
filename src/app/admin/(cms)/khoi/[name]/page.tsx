import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageTitle } from "@/components/admin/PageTitle";
import { BlockForm } from "@/components/cms/BlockForm";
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
      <PageTitle title={BLOCKS[name]} desc="Sửa trực tiếp chữ và ảnh. Để trống ô chữ sẽ trở về nội dung gốc.">
        <Link href="/admin/khoi" className="btn btn-outline">← Danh sách khối</Link>
      </PageTitle>
      {blockLists(name).map((l) => (
        <p key={l} className="card p-3 text-sm">Phần danh sách của khối này được thêm / sửa / xoá tại <Link href={`/admin/${l}`} className="font-semibold text-brand">{COLLECTIONS[l].label}</Link>.</p>
      ))}
      <BlockForm key={JSON.stringify([...saved])} name={name} fields={fields.map((f) => ({ original: f.value, image: f.image, value: saved.get(f.value) ?? null }))} />
    </div>
  );
}
