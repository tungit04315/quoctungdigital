import { RecordPage } from "@/components/cms/RecordPage";

export const metadata = { title: "Sửa" };

export default async function Page({ params }: { params: Promise<{ slug: string; id: string }> }) {
  const { slug, id } = await params;
  return <RecordPage slug={slug} id={id} />;
}
