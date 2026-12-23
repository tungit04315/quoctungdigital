"use client";

import { useKeepForm } from "@/components/useKeepForm";
import { Field, FormAlert, Spinner } from "@/components/Field";
import { changeAdminPassword, updateAdminProfile, type AdminState } from "@/app/admin/actions";
import { useUnsavedGuard } from "./useUnsavedGuard";
import { ImageDrop } from "./ConfigKit";

const initial: AdminState = {};

export function AdminProfileForm({ user }: { user: { name: string; email: string; phone: string; address: string; gender: string; birthday: string; avatar: string } }) {
  const [state, run, pending] = useKeepForm(updateAdminProfile, initial);
  const guard = useUnsavedGuard(state);
  const fe = state.fieldErrors ?? {};
  return (
    <form onSubmit={run} onChange={guard.markDirty} encType="multipart/form-data" className="card space-y-4 p-5" noValidate>
      <div className="max-w-xs"><p className="label">Ảnh đại diện</p><ImageDrop name="avatar" current={user.avatar} maxKB={800} rounded error={fe.avatar} hint="JPG, PNG, WEBP, tối đa 800KB." /></div>
      <Field id="ap-email" label="Email đăng nhập" hint="Email là định danh đăng nhập nên không thể sửa tại đây."><input id="ap-email" className="input" value={user.email} readOnly disabled /></Field>
      <Field id="ap-name" label="Tên hiển thị *" error={fe.name}><input id="ap-name" name="name" className="input" defaultValue={user.name} maxLength={80} required /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="ap-gender" label="Giới tính" error={fe.gender}>
          <select id="ap-gender" name="gender" className="input" defaultValue={user.gender}><option value="">Không chọn</option><option>Nam</option><option>Nữ</option><option>Khác</option></select>
        </Field>
        <Field id="ap-bd" label="Ngày sinh" error={fe.birthday}><input id="ap-bd" name="birthday" type="date" className="input" defaultValue={user.birthday} max={new Date().toISOString().slice(0, 10)} /></Field>
      </div>
      <Field id="ap-phone" label="Số điện thoại *" error={fe.phone}><input id="ap-phone" name="phone" type="tel" inputMode="tel" className="input" defaultValue={user.phone} required /></Field>
      <Field id="ap-addr" label="Địa chỉ"><input id="ap-addr" name="address" className="input" defaultValue={user.address} maxLength={250} /></Field>
      <FormAlert state={state} />
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? <><Spinner /> Đang lưu…</> : "Lưu thay đổi"}</button>
        {guard.dirty && !pending && <span className="text-xs text-muted">Có thay đổi chưa lưu</span>}
      </div>
    </form>
  );
}

export function AdminPasswordForm() {
  const [state, run, pending] = useKeepForm(changeAdminPassword, initial, { resetOnSuccess: true });
  const fe = state.fieldErrors ?? {};
  return (
    <form onSubmit={run} className="card space-y-4 p-5" noValidate>
      <Field id="pw-cur" label="Mật khẩu hiện tại" error={fe.current}><input id="pw-cur" name="current" type="password" className="input" autoComplete="current-password" required /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="pw-new" label="Mật khẩu mới" error={fe.next} hint="Tối thiểu 8 ký tự."><input id="pw-new" name="next" type="password" className="input" autoComplete="new-password" minLength={8} required /></Field>
        <Field id="pw-cf" label="Nhập lại mật khẩu mới" error={fe.confirm}><input id="pw-cf" name="confirm" type="password" className="input" autoComplete="new-password" required /></Field>
      </div>
      <FormAlert state={state} />
      <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? <><Spinner /> Đang xử lý…</> : "Đổi mật khẩu"}</button>
    </form>
  );
}
