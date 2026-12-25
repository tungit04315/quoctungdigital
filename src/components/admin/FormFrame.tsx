"use client";

import { useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useKeepForm } from "@/components/useKeepForm";
import { FormAlert, Spinner } from "@/components/Field";
import { useUnsavedGuard } from "./useUnsavedGuard";
import { Icon } from "./Icon";
export interface ContentState { ok?: boolean; error?: string; fieldErrors?: Record<string, string>; schema?: string }

const initial: ContentState = {};

export interface FrameCtx {
  fe: Record<string, string>;
  pending: boolean;
  state: ContentState;
  /** Báo biểu mẫu "có thay đổi chưa lưu" (dùng cho các ô không phát sự kiện change, như trình soạn thảo). */
  markDirty: () => void;
}

/**
 * Khung biểu mẫu quản trị: thanh Lưu / Làm lại / Thoát ở trên (dính) và dưới.
 * Giống ConfigForm nhưng "Thoát" quay về trang danh sách (`exitHref`) thay vì bảng điều khiển.
 */
export function FormFrame({ action, exitHref, encType = "multipart/form-data", children }: {
  action: (prev: ContentState, fd: FormData) => Promise<ContentState>;
  exitHref: string;
  encType?: string;
  children: (ctx: FrameCtx) => ReactNode;
}) {
  const [state, run, pending] = useKeepForm(action, initial);
  const guard = useUnsavedGuard(state);
  const router = useRouter();
  const [gen, setGen] = useState(0);
  const fe = state.fieldErrors ?? {};
  const confirmLoss = (msg: string) => !guard.dirty || window.confirm(msg);

  const bar = (pos: string) => (
    <div className={`card flex flex-wrap items-center gap-2 p-3 ${pos}`}>
      <button type="submit" className="btn btn-primary" disabled={pending}>
        {pending ? <><Spinner /> Đang lưu…</> : <><Icon name="check" size={17} /> Lưu</>}
      </button>
      <button type="button" className="btn btn-outline" disabled={pending}
        onClick={() => { if (confirmLoss("Khôi phục lại dữ liệu đã lưu? Các thay đổi chưa lưu sẽ mất.")) { setGen((g) => g + 1); guard.reset(); } }}>
        <Icon name="refresh" size={17} /> Làm lại
      </button>
      <button type="button" className="btn btn-outline" disabled={pending}
        onClick={() => { if (confirmLoss("Thoát mà không lưu? Các thay đổi chưa lưu sẽ mất.")) router.push(exitHref); }}>
        <Icon name="logout" size={17} /> Thoát
      </button>
      {guard.dirty && !pending && <span className="text-xs text-muted">Có thay đổi chưa lưu</span>}
    </div>
  );

  return (
    <form onSubmit={run} onChange={guard.markDirty} encType={encType} className="space-y-5" noValidate>
      {bar("sticky top-[72px] z-20")}
      <FormAlert state={state} />
      <div key={gen} className="space-y-5">{children({ fe, pending, state, markDirty: guard.markDirty })}</div>
      {bar("")}
    </form>
  );
}
