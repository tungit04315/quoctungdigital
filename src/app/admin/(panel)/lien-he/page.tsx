import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { setContactStatus } from "@/app/admin/actions";

export const metadata: Metadata = { title: "Yêu cầu tư vấn" };
interface Row { id: number; name: string; phone: string; email: string; message: string; status: string; created_at: string }

export default async function AdminContacts() {
  await requireAdmin();
  const rows = getDb().prepare("SELECT * FROM contacts ORDER BY (status = 'new') DESC, id DESC LIMIT 200").all() as Row[];
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-navy">Yêu cầu tư vấn</h1>
      {rows.length === 0 ? <div className="card p-8 text-center text-muted">Chưa có yêu cầu nào.</div> : (
        <ul className="space-y-3">
          {rows.map((c) => (
            <li key={c.id} className={`card p-4 ${c.status === "new" ? "border-brand" : ""}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-bold">{c.name} {c.status === "new" && <span className="adm-badge ml-1" data-tone="info">Mới</span>}</p>
                  <p className="text-sm"><a className="font-semibold text-brand" href={`tel:${c.phone}`}>{c.phone}</a>{c.email && <> · <a className="text-brand" href={`mailto:${c.email}`}>{c.email}</a></>}</p>
                  <p className="text-xs text-muted">{formatDate(c.created_at)}</p>
                </div>
                <form action={setContactStatus}>
                  <input type="hidden" name="id" value={c.id} />
                  <input type="hidden" name="status" value={c.status === "new" ? "done" : "new"} />
                  <button type="submit" className="btn btn-outline !min-h-9 !px-3">{c.status === "new" ? "Đánh dấu đã xử lý" : "Mở lại"}</button>
                </form>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm text-slate-700">{c.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
