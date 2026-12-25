"use client";

import { Field, FormAlert, Spinner } from "@/components/Field";
import { ImageDrop } from "@/components/admin/ConfigKit";
import { useUnsavedGuard } from "@/components/admin/useUnsavedGuard";
import { useKeepForm } from "@/components/useKeepForm";
import { updatePassword, updateProfile, type CmsState } from "@/app/admin/(cms)/actions";

const initial: CmsState = {};

export function ProfileForm({ user }: { user: { name: string; email: string; phone: string; address: string; avatar: string } }) {
  const [state, run, pending] = useKeepForm(updateProfile, initial);
  const guard = useUnsavedGuard(state);
  const fe = state.fieldErrors ?? {};
  return (
    <form onSubmit={run} onChange={guard.markDirty} encType="multipart/form-data" className="card space-y-4 p-5" noValidate>
      <div className="max-w-xs"><p className="label">Ảnh đại diện</p><ImageDrop name="avatar" current={user.avatar} maxKB={800} rounded hint="JPG, PNG, WEBP, tối đa 800KB." /></div>
      <Field id="ap-email" label="Email đăng nhập" hint="Đổi email quản trị bằng biến ADMIN_EMAIL."><input id="ap-email" className="input" value={user.email} readOnly disabled /></Field>
      <Field id="ap-name" label="Tên hiển thị *" error={fe.name}><input id="ap-name" name="name" className="input" defaultValue={user.name} maxLength={80} required /></Field>
      <Field id="ap-phone" label="Số điện thoại" error={fe.phone}><input id="ap-phone" name="phone" type="tel" className="input" defaultValue={user.phone} /></Field>
      <Field id="ap-addr" label="Địa chỉ"><input id="ap-addr" name="address" className="input" defaultValue={user.address} maxLength={250} /></Field>
      <FormAlert state={state} />
      <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? <><Spinner /> Đang lưu…</> : "Lưu thay đổi"}</button>
    </form>
  );
}

export function PasswordForm() {
  const [state, run, pending] = useKeepForm(updatePassword, initial, { resetOnSuccess: true });
  const fe = state.fieldErrors ?? {};
  return (
    <form onSubmit={run} className="card space-y-4 p-5" noValidate>
      <Field id="pw-cur" label="Mật khẩu hiện tại" error={fe.current}><input id="pw-cur" name="current" type="password" className="input" autoComplete="current-password" /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="pw-new" label="Mật khẩu mới" error={fe.next} hint="Tối thiểu 8 ký tự."><input id="pw-new" name="next" type="password" className="input" autoComplete="new-password" /></Field>
        <Field id="pw-cf" label="Nhập lại mật khẩu mới" error={fe.confirm}><input id="pw-cf" name="confirm" type="password" className="input" autoComplete="new-password" /></Field>
      </div>
      <FormAlert state={state} />
      <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? <><Spinner /> Đang xử lý…</> : "Đổi mật khẩu"}</button>
    </form>
  );
}
