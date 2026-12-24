"use client";

import { FormAlert, Spinner } from "@/components/Field";
import { useKeepForm } from "@/components/useKeepForm";
import { saveBlock, saveRecord, saveSettings, type CmsState } from "@/app/admin/(cms)/actions";

const ACTIONS = { record: saveRecord, block: saveBlock, settings: saveSettings };
const initial: CmsState = {};

export function CmsForm({ kind, children }: { kind: keyof typeof ACTIONS; children: React.ReactNode }) {
  const [state, onSubmit, pending] = useKeepForm(ACTIONS[kind], initial);
  return (
    <form onSubmit={onSubmit} className="card space-y-4 p-5" aria-busy={pending}>
      {children}
      <FormAlert state={state} />
      <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? <><Spinner /> Đang lưu…</> : "Lưu"}</button>
    </form>
  );
}
