"use client";

import { Panel } from "@/components/admin/ConfigKit";
import { FormFrame } from "@/components/admin/FormFrame";
import { saveRecord } from "@/app/admin/(cms)/actions";
import type { Field } from "@/lib/cms/schema";
import { FieldInput, type Options } from "./FieldInput";

interface Props { slug: string; id: string; fields: Field[]; values: Record<string, string | number | boolean>; options: Options }

/** Biểu mẫu thêm / sửa: cột trái là nội dung, cột phải là ảnh, phân loại và trạng thái. */
export function RecordForm({ slug, id, fields, values, options }: Props) {
  const isSeo = (f: Field) => f.name.startsWith("seo");
  const isSide = (f: Field) => ["image", "ref", "bool", "number", "date"].includes(f.type);
  return (
    <FormFrame action={saveRecord} exitHref={`/admin/${slug}`}>
      {({ fe, markDirty }) => {
        const input = (f: Field) => <FieldInput key={f.name} field={f} value={values[f.name]} options={options} error={fe[f.name]} onDirty={markDirty} />;
        const images = fields.filter((f) => f.type === "image");
        const settings = fields.filter((f) => isSide(f) && f.type !== "image");
        const seo = fields.filter(isSeo);
        return (
          <>
            <input type="hidden" name="list" value={slug} />
            <input type="hidden" name="id" value={id} />
            <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr] xl:items-start">
              <div className="min-w-0 space-y-5">
                <Panel title="Thông tin nội dung">{fields.filter((f) => !isSide(f) && !isSeo(f)).map(input)}</Panel>
                {seo.length > 0 && <Panel title="Tối ưu SEO">{seo.map(input)}</Panel>}
              </div>
              <div className="space-y-5">
                {images.length > 0 && <Panel title="Ảnh đại diện">{images.map(input)}</Panel>}
                <Panel title="Phân loại & trạng thái">{settings.map(input)}</Panel>
              </div>
            </div>
          </>
        );
      }}
    </FormFrame>
  );
}
