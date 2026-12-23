"use client";

import { useKeepForm } from "@/components/useKeepForm";
import { useUnsavedGuard } from "./useUnsavedGuard";
import { Field, FormAlert, Spinner } from "@/components/Field";
import { saveBanner, saveBrand, saveCategory, saveCoupon, savePage, type AdminState } from "@/app/admin/actions";
import type { Banner, Brand, Category, PageRow } from "@/lib/queries";

const initial: AdminState = {};
type Act = (prev: AdminState, fd: FormData) => Promise<AdminState>;

function Shell({ action, children, submit, className = "", resetOnSuccess = false }: { action: Act; children: React.ReactNode; submit: string; className?: string; resetOnSuccess?: boolean }) {
  const [state, run, pending] = useKeepForm(action, initial, { resetOnSuccess });
  const guard = useUnsavedGuard(state);
  return (
    <form onSubmit={run} onChange={guard.markDirty} className={`space-y-3 ${className}`}>
      {children}
      <FormAlert state={state} />
      <div className="flex flex-wrap items-center gap-3"><button type="submit" className="btn btn-primary !min-h-10" disabled={pending}>{pending ? <><Spinner /> Đang lưu…</> : submit}</button>{guard.dirty && !pending && <span className="text-xs text-muted">Có thay đổi chưa lưu</span>}</div>
    </form>
  );
}

const KINDS = [["phone", "Điện thoại"], ["tablet", "Máy tính bảng"], ["laptop", "Laptop"], ["watch", "Đồng hồ"], ["audio", "Tai nghe"], ["accessory", "Phụ kiện"]];

export interface ParentOption { id: number; label: string }

/** Form danh mục dùng chung cho 3 cấp. `level` quyết định có ô chọn danh mục cha hay không. */
export function CategoryForm({ category, level = 1, parents = [] }: { category?: Category; level?: 1 | 2 | 3; parents?: ParentOption[] }) {
  const p = category ? `c${category.id}` : `cnew${level}`;
  return (
    <Shell action={saveCategory} submit={category ? "Lưu thay đổi" : `Thêm danh mục cấp ${level}`} className="card p-4" resetOnSuccess={!category}>
      {category && <input type="hidden" name="id" value={category.id} />}
      <input type="hidden" name="level" value={level} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id={`${p}-n`} label={`Tên danh mục cấp ${level} *`}><input id={`${p}-n`} name="name" className="input" defaultValue={category?.name} required maxLength={80} /></Field>
        {level === 1 ? (
          <Field id={`${p}-k`} label="Loại (quyết định bộ lọc)"><select id={`${p}-k`} name="kind" className="input" defaultValue={category?.kind ?? "phone"}>{KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
        ) : (
          <Field id={`${p}-p`} label={`Thuộc danh mục cấp ${level - 1} *`}>
            <select id={`${p}-p`} name="parent_id" className="input" defaultValue={category?.parent_id ?? ""} required>
              <option value="" disabled>— Chọn danh mục cấp {level - 1} —</option>
              {parents.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
            </select>
          </Field>
        )}
      </div>
      <Field id={`${p}-d`} label="Mô tả (hiển thị đầu trang danh mục)"><input id={`${p}-d`} name="description" className="input" defaultValue={category?.description} maxLength={300} /></Field>
      <div className="grid gap-3 sm:grid-cols-[8rem_1fr] sm:items-end">
        <Field id={`${p}-s`} label="Thứ tự hiển thị"><input id={`${p}-s`} name="sort" inputMode="numeric" className="input" defaultValue={category?.sort ?? 0} /></Field>
        <fieldset className="flex flex-wrap gap-x-6 gap-y-2 pb-2">
          <legend className="sr-only">Hiển thị</legend>
          <label className="flex min-h-9 items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={category ? !!category.active : true} className="h-4 w-4 accent-[#ff5a1f]" /> Hiển thị trên website</label>
          <label className="flex min-h-9 items-center gap-2 text-sm"><input type="checkbox" name="is_new" defaultChecked={!!category?.is_new} className="h-4 w-4 accent-[#ff5a1f]" /> Gắn nhãn “Mới”</label>
        </fieldset>
      </div>
    </Shell>
  );
}

export function BrandForm({ brand }: { brand?: Brand }) {
  const p = brand ? `b${brand.id}` : "bnew";
  return (
    <Shell action={saveBrand} submit={brand ? "Lưu" : "Thêm"} className="flex flex-wrap items-end gap-2 [&>*]:!m-0" resetOnSuccess={!brand}>
      {brand && <input type="hidden" name="id" value={brand.id} />}
      <div className="min-w-40 flex-1"><Field id={`${p}-n`} label={brand ? "Tên" : "Thêm thương hiệu"}><input id={`${p}-n`} name="name" className="input !min-h-10" defaultValue={brand?.name} required /></Field></div>
    </Shell>
  );
}

export function CouponForm() {
  return (
    <Shell action={saveCoupon} submit="Lưu mã giảm giá" className="card p-4" resetOnSuccess>
      <p className="text-xs text-muted">Nhập lại một mã đã có để cập nhật mã đó.</p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field id="cp-code" label="Mã *"><input id="cp-code" name="code" className="input uppercase" placeholder="TUNG100" required /></Field>
        <Field id="cp-type" label="Loại giảm"><select id="cp-type" name="type" className="input" defaultValue="fixed"><option value="fixed">Số tiền cố định (đ)</option><option value="percent">Phần trăm (%)</option></select></Field>
        <Field id="cp-val" label="Giá trị giảm *" hint="Đồng hoặc % (1–90)"><input id="cp-val" name="value" inputMode="numeric" className="input" required /></Field>
        <Field id="cp-min" label="Đơn tối thiểu (đ)"><input id="cp-min" name="min_order" inputMode="numeric" className="input" defaultValue="0" /></Field>
        <Field id="cp-max" label="Giảm tối đa (đ, cho %)"><input id="cp-max" name="max_discount" inputMode="numeric" className="input" /></Field>
        <Field id="cp-uses" label="Số lượt dùng tối đa"><input id="cp-uses" name="max_uses" inputMode="numeric" className="input" placeholder="Không giới hạn" /></Field>
        <Field id="cp-start" label="Bắt đầu"><input id="cp-start" name="starts" type="date" className="input" /></Field>
        <Field id="cp-end" label="Kết thúc (hết ngày)"><input id="cp-end" name="ends" type="date" className="input" /></Field>
      </div>
    </Shell>
  );
}

export function BannerForm({ banner }: { banner?: Banner }) {
  const p = banner ? `bn${banner.id}` : "bnnew";
  return (
    <Shell action={saveBanner} submit={banner ? "Lưu banner" : "Thêm banner"} className="card p-4" resetOnSuccess={!banner}>
      {banner && <input type="hidden" name="id" value={banner.id} />}
      <div className="grid gap-3 sm:grid-cols-2">
        <Field id={`${p}-t`} label="Tiêu đề *"><input id={`${p}-t`} name="title" className="input" defaultValue={banner?.title} required maxLength={120} /></Field>
        <Field id={`${p}-s`} label="Mô tả ngắn"><input id={`${p}-s`} name="subtitle" className="input" defaultValue={banner?.subtitle} maxLength={200} /></Field>
        <Field id={`${p}-l`} label="Liên kết (/trang hoặc https://…)"><input id={`${p}-l`} name="link" className="input" defaultValue={banner?.link ?? "/"} required /></Field>
        <Field id={`${p}-c`} label="Chữ trên nút"><input id={`${p}-c`} name="cta_label" className="input" defaultValue={banner?.cta_label ?? "Xem ngay"} maxLength={40} /></Field>
        <Field id={`${p}-th`} label="Màu nền"><select id={`${p}-th`} name="theme" className="input" defaultValue={banner?.theme ?? "navy"}><option value="navy">Xanh navy</option><option value="orange">Cam</option><option value="slate">Xám đậm</option></select></Field>
        <Field id={`${p}-o`} label="Thứ tự"><input id={`${p}-o`} name="sort" inputMode="numeric" className="input" defaultValue={banner?.sort ?? 0} /></Field>
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="active" defaultChecked={banner ? !!banner.active : true} className="h-4 w-4 accent-[#ff5a1f]" /> Đang hiển thị</label>
    </Shell>
  );
}

export function PageForm({ page }: { page: PageRow }) {
  return (
    <Shell action={savePage} submit="Lưu nội dung" className="card p-4">
      <input type="hidden" name="slug" value={page.slug} />
      <Field id={`pg-${page.slug}-t`} label="Tiêu đề"><input id={`pg-${page.slug}-t`} name="title" className="input" defaultValue={page.title} required maxLength={120} /></Field>
      <Field id={`pg-${page.slug}-c`} label="Nội dung" hint="Dòng bắt đầu bằng “## ” là tiêu đề mục; các dòng còn lại là đoạn văn."><textarea id={`pg-${page.slug}-c`} name="content" rows={10} className="input font-mono text-sm" defaultValue={page.content} required maxLength={20000} /></Field>
    </Shell>
  );
}
