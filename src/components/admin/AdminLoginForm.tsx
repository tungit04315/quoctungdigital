"use client";

import { useState } from "react";
import { useKeepForm } from "@/components/useKeepForm";
import { FormAlert, Spinner } from "@/components/Field";
import { adminLogin, type AdminState } from "@/app/admin/actions";
import { Icon } from "./Icon";

const initial: AdminState = {};

export function AdminLoginForm({ next }: { next: string }) {
  const [state, onSubmit, pending] = useKeepForm(adminLogin, initial);
  const [show, setShow] = useState(false);
  return (
    // Gửi bằng onSubmit (Enter cũng gửi); nút bị vô hiệu khi đang xử lý nên không gửi lặp.
    <form onSubmit={onSubmit} className="space-y-4" aria-busy={pending}>
      <input type="hidden" name="next" value={next} />
      <div>
        <label htmlFor="al-email" className="label">Email đăng nhập</label>
        <input id="al-email" name="email" type="email" className="input" autoComplete="username" autoFocus required maxLength={120} disabled={pending} placeholder="ten@congty.vn" />
      </div>
      <div>
        <label htmlFor="al-pass" className="label">Mật khẩu</label>
        <div className="relative">
          <input id="al-pass" name="password" type={show ? "text" : "password"} className="input !pr-11" autoComplete="current-password" required maxLength={100} disabled={pending} />
          <button type="button" onClick={() => setShow((v) => !v)} className="adm-iconbtn absolute right-0 top-0" aria-label={show ? "Ẩn mật khẩu" : "Hiện mật khẩu"} aria-pressed={show}>
            <Icon name={show ? "eyeOff" : "eye"} size={18} />
          </button>
        </div>
      </div>
      <label className="flex min-h-9 items-center gap-2 text-sm">
        <input type="checkbox" name="remember" className="h-4 w-4" /> Ghi nhớ đăng nhập trên thiết bị này (14 ngày)
      </label>
      <FormAlert state={state} />
      <button type="submit" className="btn btn-primary w-full !min-h-11" disabled={pending}>
        {pending ? <><Spinner /> Đang đăng nhập…</> : "Đăng nhập"}
      </button>
      <p className="text-center text-xs text-muted">Quên mật khẩu? Hãy liên hệ quản trị viên hệ thống để được đặt lại.</p>
    </form>
  );
}
