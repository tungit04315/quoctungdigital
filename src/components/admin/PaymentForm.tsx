"use client";

import { useState } from "react";
import { savePaymentConfig } from "@/app/admin/checkout-actions";
import type { PaymentMethodCfg } from "@/lib/checkout-shared";
import { ConfigForm, Err, Toggle } from "./ConfigKit";
import { Icon } from "./Icon";
import { RichEditor } from "./RichEditor";
import { useDirtyPing } from "./useDirtyPing";

const BUILTIN = new Set(["cod", "transfer", "store"]);
const newId = () => `pm-${Math.random().toString(36).slice(2, 8)}`;

function Fields({ methods, fe }: { methods: PaymentMethodCfg[]; fe: Record<string, string> }) {
  const { ping, node } = useDirtyPing();
  const [list, setList] = useState<PaymentMethodCfg[]>(methods);
  const mutate = (fn: (cur: PaymentMethodCfg[]) => PaymentMethodCfg[]) => { setList(fn); ping(); };
  const move = (i: number, d: -1 | 1) => mutate((cur) => { const j = i + d; if (j < 0 || j >= cur.length) return cur; const n = [...cur]; [n[i], n[j]] = [n[j], n[i]]; return n; });

  return (
    <>
      {node}
      <p className="text-sm text-muted">
        Khi khách chọn một phương thức ở trang đặt hàng, phần <b>nội dung</b> bên dưới sẽ hiện ngay dưới danh sách (ví dụ số tài khoản, hướng dẫn chuyển khoản, QR). Dùng nút ↑ ↓ để đổi thứ tự hiển thị.
      </p>
      {list.map((m, i) => (
        <section key={m.id} className="card" aria-label={`Phương thức ${i + 1}`}>
          <input type="hidden" name="pm_id" value={m.id} />
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3">
            <h2 className="font-bold">Phương thức {i + 1}</h2>
            <div className="flex flex-wrap items-center gap-2">
              <Toggle name={`pm_enabled_${m.id}`} label="Đang bật" defaultChecked={m.enabled} />
              <button type="button" className="btn btn-outline !min-h-9" aria-label="Chuyển lên" disabled={i === 0} onClick={() => move(i, -1)}><span aria-hidden="true">↑</span></button>
              <button type="button" className="btn btn-outline !min-h-9" aria-label="Chuyển xuống" disabled={i === list.length - 1} onClick={() => move(i, 1)}><span aria-hidden="true">↓</span></button>
              {!BUILTIN.has(m.id) && (
                <button type="button" className="btn btn-outline !min-h-9 text-danger" onClick={() => { if (window.confirm(`Xóa phương thức "${m.label || i + 1}"? Các đơn cũ vẫn giữ nguyên tên đã lưu.`)) mutate((cur) => cur.filter((x) => x.id !== m.id)); }}>
                  <Icon name="trash" size={15} /> Xóa
                </button>
              )}
            </div>
          </div>
          <div className="space-y-4 p-5">
            <div>
              <label className="label" htmlFor={`pm_label_${m.id}`}>Tên phương thức</label>
              <input id={`pm_label_${m.id}`} name={`pm_label_${m.id}`} className="input" defaultValue={m.label} maxLength={80} placeholder="Ví dụ: Chuyển khoản ngân hàng" aria-invalid={!!fe[`pm_label_${m.id}`]} />
              <Err id={`pm_label_${m.id}`} msg={fe[`pm_label_${m.id}`]} />
            </div>
            <div>
              <label className="label" htmlFor={`pm-content-${m.id}`}>Nội dung hiển thị khi khách chọn</label>
              <RichEditor id={`pm-content-${m.id}`} name={`pm_content_${m.id}`} defaultValue={m.content} onDirty={ping} />
            </div>
          </div>
        </section>
      ))}
      <button type="button" className="btn btn-dark" disabled={list.length >= 12} onClick={() => mutate((cur) => [...cur, { id: newId(), label: "", enabled: true, content: "" }])}>
        <Icon name="plus" size={17} /> Thêm phương thức thanh toán
      </button>
    </>
  );
}

export function PaymentForm({ methods }: { methods: PaymentMethodCfg[] }) {
  return <ConfigForm action={savePaymentConfig}>{({ fe }) => <Fields methods={methods} fe={fe} />}</ConfigForm>;
}
