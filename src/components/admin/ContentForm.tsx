"use client";

import { useState } from "react";
import { FormFrame, type FrameCtx } from "./FormFrame";
import { ImageDrop, Panel, TextArea, TextField, Toggle, Err } from "./ConfigKit";
import { RichEditor } from "./RichEditor";
import { SchemaPanel, SeoPanel } from "./SeoPanels";
import { savePageContent } from "@/app/admin/content-actions";
import { LOCKED_PAGE_SLUG, slugifyVi, type SeoMeta } from "@/lib/seo-shared";
import type { PageFull } from "@/lib/pages";

interface Props {
  /** Trang đang sửa; bỏ trống khi thêm mới. */
  page?: PageFull;
  /** HTML đã lọc an toàn của nội dung (văn bản cũ đã được chuyển sang HTML ở server). */
  bodyHtml: string;
  seo: SeoMeta;
  siteUrl: string;
}

/** Biểu mẫu thêm/sửa trang nội dung dùng chung cho mọi trang (giới thiệu, chính sách, hướng dẫn…). */
export function ContentForm(props: Props) {
  return (
    <FormFrame action={savePageContent} exitHref="/admin/noi-dung">
      {(ctx) => <Fields {...props} ctx={ctx} />}
    </FormFrame>
  );
}

function Fields({ page, bodyHtml, seo, siteUrl, ctx }: Props & { ctx: FrameCtx }) {
  const { fe, markDirty, state } = ctx;
  const locked = page?.slug === LOCKED_PAGE_SLUG;
  const [title, setTitle] = useState(page?.title ?? "");
  const [auto, setAuto] = useState(!page);
  const [slugInput, setSlugInput] = useState(page?.slug ?? "");
  const slug = locked ? LOCKED_PAGE_SLUG : auto ? slugifyVi(title) : slugInput;
  const prefix = slug === LOCKED_PAGE_SLUG ? "/" : "/chinh-sach/";

  return (
    <>
      <input type="hidden" name="orig_slug" value={page?.slug ?? ""} />
      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr] xl:items-start">
        <div className="space-y-5">
          <Panel title="Đường dẫn">
            <label className={`flex items-center gap-2 text-sm ${locked ? "opacity-60" : "cursor-pointer"}`}>
              <input type="checkbox" checked={auto && !locked} disabled={locked} className="h-4 w-4 accent-[#ff5a1f]"
                onChange={(e) => { setAuto(e.target.checked); if (!e.target.checked) setSlugInput(slug); }} />
              Thay đổi đường dẫn theo tiêu đề mới
            </label>
            <p className="text-sm text-muted">
              Đường dẫn mẫu (vi): {siteUrl}{prefix}<b className="text-brand">{slug || "…"}</b>
            </p>
            <div>
              <label htmlFor="slug" className="label">Đường dẫn (vui lòng không nhập trùng)</label>
              <input id="slug" name="slug" className="input" value={slug} readOnly={locked || auto} maxLength={80}
                onChange={(e) => setSlugInput(e.target.value)} aria-invalid={!!fe.slug} aria-describedby={fe.slug ? "slug-error" : undefined} />
              {locked && <p className="mt-1 text-xs text-muted">Trang Giới thiệu gắn cố định với đường dẫn /gioi-thieu nên không đổi được.</p>}
              <Err id="slug" msg={fe.slug} />
            </div>
          </Panel>

          <Panel title="Thông tin nội dung">
            <div>
              <label htmlFor="title" className="label">Tiêu đề (vi)</label>
              <input id="title" name="title" className="input" value={title} maxLength={150} onChange={(e) => setTitle(e.target.value)}
                aria-invalid={!!fe.title} aria-describedby={fe.title ? "title-error" : undefined} />
              <Err id="title" msg={fe.title} />
            </div>
            <TextArea id="description" label="Mô tả (vi)" defaultValue={page?.description} rows={4} maxLength={500} placeholder="Mô tả (vi)" error={fe.description}
              hint="Mô tả ngắn của trang; dùng làm mô tả mặc định cho SEO khi chưa nhập SEO Description." />
            <div>
              <label htmlFor="content-editor" className="label">Nội dung (vi)</label>
              <RichEditor id="content-editor" name="content" defaultValue={bodyHtml} onDirty={markDirty} />
              <Err id="content-editor" msg={fe.content} />
            </div>
          </Panel>
        </div>

        <div className="space-y-5">
          <Panel title="Ảnh đại diện">
            <ImageDrop name="image" current={page?.image} error={fe.image}
              hint="Width: 600 px - Height: 600 px (jpg, png, webp, gif, avif; tối đa 5MB). Dùng làm ảnh chia sẻ (Open Graph) và trong Schema." />
          </Panel>
          <Panel title="Tình trạng">
            {locked
              ? <p className="text-sm text-muted">Trang Giới thiệu luôn được hiển thị.</p>
              : <Toggle name="active" label="Hiển thị trên website" defaultChecked={page ? page.active : true} />}
            <TextField id="sort" label="Số thứ tự" type="number" defaultValue={String(page?.sort ?? 0)} hint="Số nhỏ hiển thị trước (chân trang, danh sách)." error={fe.sort} />
            {page && <p className="text-xs text-muted">Cập nhật lần cuối: {page.updated_at} (UTC)</p>}
          </Panel>
        </div>
      </div>

      <SeoPanel seo={seo} onDirty={markDirty} source={{ title: page?.title ?? "", description: page?.description }} />
      <SchemaPanel initial={seo.schema_json} generated={state.schema} error={fe.schema_json} onDirty={markDirty} />
    </>
  );
}
