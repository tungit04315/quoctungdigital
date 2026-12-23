"use client";

import Link from "next/link";
import { FormFrame, type FrameCtx } from "./FormFrame";
import { Panel } from "./ConfigKit";
import { SchemaPanel, SeoPanel } from "./SeoPanels";
import { saveSeoMeta } from "@/app/admin/content-actions";
import type { SeoMeta, SeoScope } from "@/lib/seo-shared";

interface Props {
  scope: Exclude<SeoScope, "page">;
  id: string;
  name: string;
  /** Đường dẫn công khai của trang (để xem nhanh). */
  path: string;
  description?: string;
  seo: SeoMeta;
}

/** Biểu mẫu chỉ có SEO & Schema cho trang hệ thống, danh mục và sản phẩm. */
export function SeoEditor(props: Props) {
  return (
    <FormFrame action={saveSeoMeta} exitHref={`/admin/seo?scope=${props.scope}`}>
      {(ctx) => <Fields {...props} ctx={ctx} />}
    </FormFrame>
  );
}

function Fields({ scope, id, name, path, description, seo, ctx }: Props & { ctx: FrameCtx }) {
  const { fe, markDirty, state } = ctx;
  return (
    <>
      <input type="hidden" name="scope" value={scope} />
      <input type="hidden" name="key" value={id} />
      <Panel title="Trang cần cấu hình SEO">
        <p className="font-semibold">{name}</p>
        <p className="text-sm text-muted">
          Đường dẫn: <Link href={path} target="_blank" className="text-brand hover:underline">{path}</Link>
        </p>
      </Panel>
      <SeoPanel seo={seo} onDirty={markDirty} source={{ title: name, description }} />
      <SchemaPanel initial={seo.schema_json} generated={state.schema} error={fe.schema_json} onDirty={markDirty} />
    </>
  );
}
