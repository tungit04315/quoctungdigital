"use client";

import { ImageDrop, Toggle } from "@/components/admin/ConfigKit";
import { RichEditor } from "@/components/admin/RichEditor";
import type { Field } from "@/lib/cms/schema";

export type Options = Record<string, { id: string; label: string }[]>;
type Value = string | number | boolean | undefined;

export function FieldInput({ field: f, value, options, error, onDirty }: { field: Field; value?: Value; options?: Options; error?: string; onDirty?: () => void }) {
  const id = `f-${f.name}`;
  const text = value === undefined ? "" : String(value);
  const common = { id, name: f.name, className: "input", defaultValue: text, "aria-invalid": !!error };
  if (f.type === "bool") return <Toggle name={f.name} label={f.label} defaultChecked={value === undefined ? f.name === "active" : Boolean(value)} />;
  return (
    <div>
      {f.type !== "image" && <label htmlFor={id} className="label">{f.label}{f.required && " *"}</label>}
      {f.type === "rich" ? <RichEditor id={id} name={f.name} defaultValue={text} onDirty={onDirty} />
        : f.type === "textarea" || f.type === "lines" ? <textarea {...common} className="input !h-auto py-2" rows={f.type === "lines" ? 7 : 4} />
        : f.type === "ref" ? (
          <select {...common}>
            <option value="">{f.required ? "— Chọn —" : "— Không —"}</option>
            {(options?.[f.ref!] ?? []).map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        ) : f.type === "image" ? <ImageDrop name={f.name} current={text} maxKB={4096} hint="JPG, PNG, WebP, GIF hoặc AVIF, tối đa 4MB." error={error} />
        : <input {...common} type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"} />}
      {f.help && <p className="mt-1 text-xs text-muted">{f.help}</p>}
      {error && f.type !== "image" && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}
