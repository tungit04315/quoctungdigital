/* eslint-disable @next/next/no-img-element -- ảnh Cloudinary đã tối ưu sẵn */
"use client";

import { ImageDrop, Panel } from "@/components/admin/ConfigKit";
import { FormFrame } from "@/components/admin/FormFrame";
import { saveBlock } from "@/app/admin/(cms)/actions";

interface Item { original: string; image: boolean; value: string | null }

export function BlockForm({ name, fields }: { name: string; fields: Item[] }) {
  const rows = fields.map((f, i) => ({ ...f, i }));
  const texts = rows.filter((r) => !r.image);
  const images = rows.filter((r) => r.image);
  const hidden = (r: (typeof rows)[number]) => (
    <>
      <input type="hidden" name={`o${r.i}`} value={r.original} />
      <input type="hidden" name={`k${r.i}`} value={r.image ? "image" : "text"} />
    </>
  );
  return (
    <FormFrame action={saveBlock} exitHref="/admin/khoi">
      {() => (
        <>
          <input type="hidden" name="block" value={name} />
          <input type="hidden" name="count" value={fields.length} />
          {texts.length > 0 && (
            <Panel title="Chữ trong khối">
              {texts.map((r, n) => (
                <div key={r.original}>
                  {hidden(r)}
                  <label htmlFor={`v${r.i}`} className="label">Đoạn {n + 1}</label>
                  <textarea id={`v${r.i}`} name={`v${r.i}`} className="input !h-auto py-2" rows={r.original.length > 90 ? 3 : 1} defaultValue={r.value ?? r.original} />
                </div>
              ))}
            </Panel>
          )}
          {images.length > 0 && (
            <Panel title="Ảnh trong khối (tổng tải lên tối đa 4 MB mỗi lần lưu)">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {images.map((r, n) => (
                  <div key={r.original}>
                    {hidden(r)}
                    <p className="label">Ảnh {n + 1}</p>
                    <ImageDrop removable={false} name={`v${r.i}`} current={r.value ?? r.original} maxKB={4096} hint={r.value ? "Đang dùng ảnh bạn đã tải lên." : "Đang dùng ảnh gốc."} />
                    {r.value && <label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" name={`r${r.i}`} /> Dùng lại ảnh gốc</label>}
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </>
      )}
    </FormFrame>
  );
}
