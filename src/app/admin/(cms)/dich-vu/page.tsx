/* eslint-disable @next/next/no-img-element -- ảnh Cloudinary đã tối ưu sẵn */
import type { Metadata } from "next";
import Link from "next/link";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { PageTitle } from "@/components/admin/PageTitle";
import { ServiceForm } from "@/components/cms/ServiceForm";
import { requireAdmin } from "@/lib/auth";
import { listServices } from "@/lib/cms/services";
import { deleteService, importDefaultServices } from "../actions";

export const metadata: Metadata = { title: "Dịch vụ" };

export default async function ServicesAdmin({ searchParams }: { searchParams: Promise<{ sua?: string }> }) {
  await requireAdmin();
  const [{ sua }, rows] = await Promise.all([searchParams, listServices()]);
  const editing = rows.find((r) => r.id === sua);
  return (
    <div className="space-y-4">
      <PageTitle title="Dịch vụ" desc="Hiển thị ở khối Dịch vụ và ô chọn nhu cầu trong form đăng ký." />
      <ServiceForm key={editing?.id ?? `new-${rows.length}`} service={editing} nextSort={Math.max(0, ...rows.map((r) => r.sort)) + 1} />
      {rows.length === 0 ? (
        <div className="card space-y-3 p-8 text-center">
          <p className="text-muted">Chưa có dịch vụ nào, khối Dịch vụ đang ẩn trên trang chủ.</p>
          <form action={importDefaultServices}><button type="submit" className="btn btn-outline">Nhập 5 dịch vụ mẫu</button></form>
        </div>
      ) : (
        <ul className="space-y-3">
          {rows.map((s) => (
            <li key={s.id} className="card flex flex-wrap items-center gap-4 p-4">
              {s.image && <img src={s.image} alt="" className="h-14 w-20 rounded-lg object-contain" />}
              <div className="min-w-0 flex-1">
                <p className="font-bold">{s.sort}. {s.title} {!s.active && <span className="adm-badge ml-1">Đang ẩn</span>}</p>
                <p className="truncate text-sm text-muted">{s.desc}</p>
              </div>
              <Link href={`/admin/dich-vu?sua=${s.id}`} className="btn btn-outline !min-h-9 !px-3">Sửa</Link>
              <form action={deleteService}>
                <input type="hidden" name="id" value={s.id} />
                <ConfirmButton message={`Xoá dịch vụ “${s.title}”?`}>Xoá</ConfirmButton>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
