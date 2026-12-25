/* eslint-disable @next/next/no-img-element -- ảnh Cloudinary đã tối ưu sẵn */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getContent } from "@/lib/cms/content";
import SiteExtras from "@/components/SiteExtras";
import { looksLikeHtml, sanitizeHtml } from "@/lib/html";
import { SITE } from "@/lib/config";

const TYPES: Record<string, { list: string; label: string }> = {
  "dich-vu": { list: "services", label: "Dịch vụ" }, "du-an": { list: "projects", label: "Dự án" }, "tin-tuc": { list: "posts", label: "Tin tức" },
};
type Props = { params: Promise<{ type: string; id: string }> };

async function load({ params }: Props) {
  const { type, id } = await params;
  if (!Object.hasOwn(TYPES, type)) notFound();
  const content = await getContent();
  const item = content.lists[TYPES[type].list]?.find((r) => r.id === id);
  if (!item) notFound();
  return { item, content, label: TYPES[type].label };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { item } = await load(props);
  const image = String(item.image || "");
  const title = String(item.seoTitle || item.title);
  return { title, description: String(item.seoDesc || item.desc || ""), alternates: { canonical: null }, ...(image ? { openGraph: { title, images: [image] } } : {}) };
}

export default async function Detail(props: Props) {
  const { item, content, label } = await load(props);
  const phone = content.settings.phone || SITE.phone;
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <Link href="/" className="font-semibold text-brand">← {SITE.name}</Link>
      <p className="mt-6 text-sm font-bold uppercase tracking-wide text-muted">{label}</p>
      <h1 className="mt-1 text-3xl font-extrabold text-navy">{String(item.title)}</h1>
      {item.desc ? <p className="mt-3 text-lg text-muted">{String(item.desc)}</p> : null}
      {item.image ? <img src={String(item.image)} alt={String(item.title)} className="mt-6 w-full rounded-2xl" /> : null}
      {looksLikeHtml(String(item.body || "")) ? (
        <div className="rte-content mt-6" dangerouslySetInnerHTML={{ __html: sanitizeHtml(String(item.body)) }} />
      ) : (
        <div className="mt-6 space-y-4 leading-relaxed">
          {String(item.body || "").split(/\n\s*\n/).filter((p) => p.trim()).map((p, i) => <p key={i} className="whitespace-pre-line">{p.trim()}</p>)}
        </div>
      )}
      <SiteExtras />
      <div className="mt-10 flex flex-wrap gap-3">
        <a className="btn btn-primary" href={`tel:${phone}`}>Gọi tư vấn</a>
        <Link className="btn btn-outline" href="/#hm-contact">Gửi yêu cầu</Link>
      </div>
    </main>
  );
}
