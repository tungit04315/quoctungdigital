import type { Metadata } from "next";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { PageTitle } from "@/components/admin/PageTitle";
import { requireAdmin } from "@/lib/auth";
import { NotConfigured } from "@/components/cms/NotConfigured";
import { db, firebaseEnabled } from "@/lib/cms/firebase";
import { deleteLead, setLeadStatus } from "../actions";

export const metadata: Metadata = { title: "Yêu cầu tư vấn" };
interface Lead { name: string; phone: string; message: string; status: string; createdAt: string }

export default async function Leads({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requireAdmin();
  if (!firebaseEnabled()) return <NotConfigured />;
  const snap = await db().collection("contacts").orderBy("createdAt", "desc").limit(200).get();
  const q = ((await searchParams).q ?? "").trim().toLowerCase().slice(0, 60);
  const rows = snap.docs.map((d) => ({ ...(d.data() as Lead), id: d.id })).filter((r) => `${r.name} ${r.phone}`.toLowerCase().includes(q));
  return (
    <div className="space-y-4">
      <PageTitle title="Yêu cầu tư vấn" desc="200 yêu cầu mới nhất từ form trên website." />
      <form method="get" className="card flex gap-2 p-3">
        <input name="q" className="input" defaultValue={q} placeholder="Tên khách hoặc số điện thoại" aria-label="Tìm yêu cầu" />
        <button type="submit" className="btn btn-dark">Tìm</button>
      </form>
      {rows.length === 0 ? <div className="card p-8 text-center text-muted">Chưa có yêu cầu nào.</div> : (
        <ul className="space-y-3">
          {rows.map((c) => (
            <li key={c.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold">{c.name} {c.status === "new" && <span className="adm-badge ml-1" data-tone="info">Mới</span>}</p>
                  <p className="text-sm"><a className="font-semibold text-brand" href={`tel:${c.phone}`}>{c.phone}</a></p>
                  <p className="text-xs text-muted">{new Date(c.createdAt).toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" })}</p>
                </div>
                <div className="flex gap-2">
                  <form action={setLeadStatus}>
                    <input type="hidden" name="id" value={c.id} />
                    <input type="hidden" name="status" value={c.status === "new" ? "done" : "new"} />
                    <button type="submit" className="btn btn-outline !min-h-9 !px-3">{c.status === "new" ? "Đánh dấu đã xử lý" : "Mở lại"}</button>
                  </form>
                  <form action={deleteLead}>
                    <input type="hidden" name="id" value={c.id} />
                    <ConfirmButton message={`Xoá yêu cầu của ${c.name}?`}>Xoá</ConfirmButton>
                  </form>
                </div>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm">{c.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
