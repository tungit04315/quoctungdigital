"use client";

import { useId, useMemo, useState } from "react";
import { saveShippingConfig } from "@/app/admin/checkout-actions";
import { areaLabel, districtToken, provinceToken, type ShippingCfg } from "@/lib/checkout-shared";
import { GEO, getProvince } from "@/lib/vn-geo";
import { ConfigForm, Err, Panel, TextField, Toggle } from "./ConfigKit";
import { Icon } from "./Icon";
import { useDirtyPing } from "./useDirtyPing";

interface Draft { id: string; name: string; fee: string; note: string; areas: string[] }

const newId = () => `r-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;

/** Chọn khu vực cho một quy tắc: cả tỉnh/thành hoặc từng quận/huyện. Các ô chọn ở đây không có `name` nên không gửi lên server. */
function AreaPicker({ areas, dup, onChange }: { areas: string[]; dup: Map<string, number>; onChange: (next: string[]) => void }) {
  const uid = useId();
  const [pc, setPc] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const districts = getProvince(pc)?.[2] ?? [];
  const wholeProvince = !!pc && areas.includes(provinceToken(pc));

  const addProvince = () => {
    if (!pc) return;
    // Thêm cả tỉnh/thành thì bỏ các quận/huyện lẻ của tỉnh đó (đã được bao gồm).
    const codes = new Set(districts.map((d) => districtToken(d[0])));
    onChange([...areas.filter((t) => !codes.has(t)), provinceToken(pc)]);
    setPicked([]);
  };
  const addDistricts = () => {
    onChange([...areas, ...picked.map(districtToken).filter((t) => !areas.includes(t))]);
    setPicked([]);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5" aria-label="Khu vực đã chọn">
        {areas.length === 0 && <span className="text-sm text-muted">Chưa chọn khu vực nào.</span>}
        {areas.map((t) => {
          const bad = (dup.get(t) ?? 0) > 1;
          return (
            <span key={t} className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium ${bad ? "border-danger text-danger" : "border-line bg-surface"}`}>
              {areaLabel(t)}{bad ? " (trùng quy tắc khác)" : ""}
              <button type="button" className="ml-0.5 font-bold leading-none hover:text-danger" aria-label={`Bỏ ${areaLabel(t)}`} onClick={() => onChange(areas.filter((x) => x !== t))}>×</button>
            </span>
          );
        })}
      </div>

      <div className="rounded-xl border border-dashed border-line p-3">
        <label className="label" htmlFor={`pc-${uid}`}>Thêm khu vực</label>
        <select id={`pc-${uid}`} className="input" value={pc} onChange={(e) => { setPc(e.target.value); setPicked([]); }}>
          <option value="">Chọn tỉnh/thành phố</option>
          {GEO.map((p) => <option key={p[0]} value={p[0]}>{p[1]}</option>)}
        </select>
        {pc && (
          <div className="mt-3 space-y-2">
            <button type="button" className="btn btn-outline !min-h-9" disabled={wholeProvince} onClick={addProvince}>
              <Icon name="plus" size={15} /> {wholeProvince ? "Đã chọn cả tỉnh/thành" : "Thêm cả tỉnh/thành này"}
            </button>
            {!wholeProvince && (
              <>
                <p className="text-xs text-muted">Hoặc chọn riêng từng quận/huyện (quy tắc theo quận/huyện được ưu tiên hơn quy tắc cả tỉnh/thành):</p>
                <div className="grid max-h-48 grid-cols-1 gap-x-4 gap-y-1 overflow-auto rounded-lg border border-line p-2 text-sm sm:grid-cols-2">
                  {districts.map((d) => {
                    const t = districtToken(d[0]);
                    const already = areas.includes(t);
                    return (
                      <label key={d[0]} className={`flex items-center gap-2 ${already ? "text-muted" : ""}`}>
                        <input type="checkbox" disabled={already} checked={already || picked.includes(d[0])}
                          onChange={(e) => setPicked((cur) => (e.target.checked ? [...cur, d[0]] : cur.filter((x) => x !== d[0])))} />
                        {d[1]}
                      </label>
                    );
                  })}
                </div>
                <button type="button" className="btn btn-dark !min-h-9" disabled={picked.length === 0} onClick={addDistricts}>
                  <Icon name="plus" size={15} /> Thêm {picked.length || ""} quận/huyện đã chọn
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function Fields({ cfg, fe }: { cfg: ShippingCfg; fe: Record<string, string> }) {
  const { ping, node } = useDirtyPing();
  const [rules, setRules] = useState<Draft[]>(() => cfg.delivery.rules.map((r) => ({ id: r.id, name: r.name, fee: String(r.fee), note: r.note, areas: r.areas })));
  const mutate = (fn: (cur: Draft[]) => Draft[]) => { setRules(fn); ping(); };
  const dup = useMemo(() => {
    const m = new Map<string, number>();
    for (const r of rules) for (const t of r.areas) m.set(t, (m.get(t) ?? 0) + 1);
    return m;
  }, [rules]);
  const move = (i: number, d: -1 | 1) => mutate((cur) => { const j = i + d; if (j < 0 || j >= cur.length) return cur; const n = [...cur]; [n[i], n[j]] = [n[j], n[i]]; return n; });

  return (
    <>
      {node}
      <Panel title="Nhận tại cửa hàng">
        <Toggle name="pickup_enabled" label="Cho phép khách chọn nhận tại cửa hàng (miễn phí)" defaultChecked={cfg.pickup.enabled} />
        <TextField id="pickup_label" label="Tên hiển thị" defaultValue={cfg.pickup.label} error={fe.pickup_label} maxLength={80} />
        <TextField id="pickup_note" label="Ghi chú ngắn" defaultValue={cfg.pickup.note} maxLength={120} />
      </Panel>

      <Panel title="Giao tận nơi (tính phí theo khu vực)">
        <Toggle name="delivery_enabled" label="Cho phép giao tận nơi" defaultChecked={cfg.delivery.enabled} />
        <TextField id="delivery_label" label="Tên hiển thị" defaultValue={cfg.delivery.label} error={fe.delivery_label} maxLength={80} />
        <TextField id="delivery_note" label="Ghi chú ngắn" defaultValue={cfg.delivery.note} maxLength={160} />
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField id="default_fee" label="Phí mặc định (đ)" defaultValue={String(cfg.delivery.defaultFee)} error={fe.default_fee} hint="Áp dụng cho khu vực chưa có quy tắc bên dưới. Nhập 0 nếu miễn phí." maxLength={20} />
          <TextField id="default_note" label="Ghi chú thời gian giao mặc định" defaultValue={cfg.delivery.defaultNote} maxLength={120} />
        </div>
        <Toggle name="allow_others" label="Vẫn giao tới khu vực chưa có quy tắc (dùng phí mặc định)" defaultChecked={cfg.delivery.allowOthers} />
        <TextField id="free_threshold" label="Miễn phí giao tận nơi cho đơn từ (đ)" defaultValue={cfg.freeThreshold ? String(cfg.freeThreshold) : ""} error={fe.free_threshold} hint="Để trống hoặc 0 nếu không miễn phí theo giá trị đơn." maxLength={20} />
      </Panel>

      <Panel title="Phí theo khu vực (Tỉnh/Thành phố – Quận/Huyện)">
        <p className="text-sm text-muted">
          Khách chọn tỉnh/thành phố và quận/huyện khi đặt hàng, hệ thống tự tính phí theo quy tắc phù hợp: quy tắc theo quận/huyện được ưu tiên hơn quy tắc cả tỉnh/thành; khu vực không thuộc quy tắc nào dùng phí mặc định.
        </p>
        {rules.length === 0 && <p className="rounded-xl border border-dashed border-line p-4 text-center text-sm text-muted">Chưa có quy tắc nào, mọi khu vực dùng phí mặc định.</p>}
        {rules.map((r, i) => (
          <section key={r.id} className="space-y-3 rounded-xl border border-line p-4" aria-label={`Quy tắc ${i + 1}`}>
            <input type="hidden" name="rule_id" value={r.id} />
            <input type="hidden" name={`rule_areas_${r.id}`} value={r.areas.join(",")} />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-bold">Quy tắc {i + 1}</h3>
              <div className="flex gap-1.5">
                <button type="button" className="btn btn-outline !min-h-9" aria-label="Chuyển lên" disabled={i === 0} onClick={() => move(i, -1)}><span aria-hidden="true">↑</span></button>
                <button type="button" className="btn btn-outline !min-h-9" aria-label="Chuyển xuống" disabled={i === rules.length - 1} onClick={() => move(i, 1)}><span aria-hidden="true">↓</span></button>
                <button type="button" className="btn btn-outline !min-h-9 text-danger" onClick={() => { if (window.confirm(`Xóa quy tắc "${r.name || i + 1}"?`)) mutate((cur) => cur.filter((x) => x.id !== r.id)); }}>
                  <Icon name="trash" size={15} /> Xóa
                </button>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-[1fr_180px]">
              <div>
                <label className="label" htmlFor={`rule_name_${r.id}`}>Tên quy tắc</label>
                <input id={`rule_name_${r.id}`} name={`rule_name_${r.id}`} className="input" defaultValue={r.name} maxLength={80} placeholder="Ví dụ: Nội thành TP.HCM" aria-invalid={!!fe[`rule_name_${r.id}`]} />
                <Err id={`rule_name_${r.id}`} msg={fe[`rule_name_${r.id}`]} />
              </div>
              <div>
                <label className="label" htmlFor={`rule_fee_${r.id}`}>Phí giao hàng (đ)</label>
                <input id={`rule_fee_${r.id}`} name={`rule_fee_${r.id}`} className="input" inputMode="numeric" defaultValue={r.fee} maxLength={20} placeholder="30000" aria-invalid={!!fe[`rule_fee_${r.id}`]} />
                <Err id={`rule_fee_${r.id}`} msg={fe[`rule_fee_${r.id}`]} />
              </div>
            </div>
            <div>
              <label className="label" htmlFor={`rule_note_${r.id}`}>Ghi chú thời gian giao (hiện cho khách)</label>
              <input id={`rule_note_${r.id}`} name={`rule_note_${r.id}`} className="input" defaultValue={r.note} maxLength={120} placeholder="Dự kiến trong ngày hoặc ngày kế tiếp" />
            </div>
            <div>
              <p className="label">Khu vực áp dụng</p>
              <AreaPicker areas={r.areas} dup={dup} onChange={(next) => mutate((cur) => cur.map((x) => (x.id === r.id ? { ...x, areas: next } : x)))} />
              <Err id={`rule_areas_${r.id}`} msg={fe[`rule_areas_${r.id}`]} />
            </div>
          </section>
        ))}
        <button type="button" className="btn btn-dark" disabled={rules.length >= 100} onClick={() => mutate((cur) => [...cur, { id: newId(), name: "", fee: "", note: "", areas: [] }])}>
          <Icon name="plus" size={17} /> Thêm quy tắc phí
        </button>
      </Panel>
    </>
  );
}

export function ShippingForm({ cfg }: { cfg: ShippingCfg }) {
  return <ConfigForm action={saveShippingConfig}>{({ fe }) => <Fields cfg={cfg} fe={fe} />}</ConfigForm>;
}
