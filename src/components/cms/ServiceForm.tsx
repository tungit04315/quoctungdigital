/* eslint-disable @next/next/no-img-element -- ảnh Cloudinary đã tối ưu sẵn */
"use client";

import Link from "next/link";
import { FormAlert, Spinner } from "@/components/Field";
import { useKeepForm } from "@/components/useKeepForm";
import { saveService, type CmsState } from "@/app/admin/(cms)/actions";
import type { Service } from "@/lib/cms/services";

const initial: CmsState = {};

export function ServiceForm({ service, nextSort }: { service?: Service; nextSort: number }) {
  const [state, onSubmit, pending] = useKeepForm(saveService, initial);
  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-5" aria-busy={pending}>
      <h2 className="font-bold text-navy">{service ? "Sửa dịch vụ" : "Thêm dịch vụ"}</h2>
      <input type="hidden" name="id" value={service?.id ?? ""} />
      <div>
        <label htmlFor="sv-title" className="label">Tên dịch vụ</label>
        <input id="sv-title" name="title" className="input" required maxLength={200} defaultValue={service?.title} />
      </div>
      <div>
        <label htmlFor="sv-desc" className="label">Mô tả ngắn</label>
        <textarea id="sv-desc" name="desc" className="input" rows={4} required maxLength={600} defaultValue={service?.desc} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sv-image" className="label">Ảnh (tối đa 4 MB)</label>
          <input id="sv-image" name="image" type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="input" />
          {service?.image && <img src={service.image} alt="Ảnh hiện tại" className="mt-2 h-24 rounded-lg object-contain" />}
        </div>
        <div>
          <label htmlFor="sv-sort" className="label">Thứ tự hiển thị</label>
          <input id="sv-sort" name="sort" type="number" min={0} max={9999} className="input" defaultValue={service?.sort ?? nextSort} />
          <label className="mt-3 flex items-center gap-2 text-sm">
            <input type="checkbox" name="active" className="h-4 w-4" defaultChecked={service?.active ?? true} /> Hiển thị trên trang chủ
          </label>
        </div>
      </div>
      <FormAlert state={state} />
      <div className="flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? <><Spinner /> Đang lưu…</> : "Lưu"}</button>
        {service && <Link href="/admin/dich-vu" className="btn btn-outline">Huỷ</Link>}
      </div>
    </form>
  );
}
