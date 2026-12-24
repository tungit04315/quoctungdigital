/* eslint-disable @next/next/no-img-element -- ảnh Cloudinary đã tối ưu sẵn */
import type { Field } from "@/lib/cms/schema";

export const ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif";
export type Options = Record<string, { id: string; label: string }[]>;

export function FieldInput({ field: f, value, options }: { field: Field; value?: string | number | boolean; options?: Options }) {
  const id = `f-${f.name}`;
  const common = { id, name: f.name, className: "input", required: f.required, defaultValue: value === undefined ? "" : String(value) };
  if (f.type === "bool") {
    return (
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name={f.name} className="h-4 w-4" defaultChecked={value === undefined ? f.name === "active" : Boolean(value)} /> {f.label}
      </label>
    );
  }
  return (
    <div>
      <label htmlFor={id} className="label">{f.label}</label>
      {f.type === "textarea" || f.type === "lines" ? <textarea {...common} rows={f.name === "body" ? 10 : 4} />
        : f.type === "ref" ? (
          <select {...common}>
            <option value="">{f.required ? "— Chọn —" : "— Không —"}</option>
            {(options?.[f.ref!] ?? []).map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        ) : f.type === "image" ? (
          <>
            <input id={id} name={f.name} type="file" accept={ACCEPT} className="input" />
            {value ? (
              <div className="mt-2 flex items-end gap-3">
                <img src={String(value)} alt="Ảnh hiện tại" className="h-24 rounded-lg object-contain" />
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" name={`${f.name}__remove`} /> Gỡ ảnh</label>
              </div>
            ) : null}
          </>
        ) : <input {...common} type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"} />}
      {f.help && <p className="mt-1 text-xs text-muted">{f.help}</p>}
    </div>
  );
}
