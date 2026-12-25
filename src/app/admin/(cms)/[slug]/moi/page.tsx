import { RecordPage } from "@/components/cms/RecordPage";

export const metadata = { title: "Thêm mới" };

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <RecordPage slug={(await params).slug} />;
}
