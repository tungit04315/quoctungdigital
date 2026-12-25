"use client";

import { ConfigForm, Panel } from "@/components/admin/ConfigKit";
import { saveSettings } from "@/app/admin/(cms)/actions";
import type { Field } from "@/lib/cms/schema";
import { FieldInput } from "./FieldInput";

export function SettingsForm({ group, title, fields, values }: { group: string; title: string; fields: Field[]; values: Record<string, string> }) {
  return (
    <ConfigForm action={saveSettings} encType="multipart/form-data">
      {({ fe }) => (
        <>
          <input type="hidden" name="group" value={group} />
          <Panel title={title}>{fields.map((f) => <FieldInput key={f.name} field={f} value={values[f.name]} error={fe[f.name]} />)}</Panel>
        </>
      )}
    </ConfigForm>
  );
}
