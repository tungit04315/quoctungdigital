"use client";

import { useState } from "react";
import { FormFrame, type FrameCtx } from "./FormFrame";
import { Err, ImageDrop, Panel, TextField, Toggle } from "./ConfigKit";
import { saveBannerItem } from "@/app/admin/banner-actions";
import { BANNER_POSITIONS, bannerPosition, type BannerPosition } from "@/lib/banner-shared";
import type { BannerFull } from "@/lib/banners";

/** Biểu mẫu thêm/sửa banner: vị trí, tiêu đề, liên kết, ảnh (kéo-thả), hiển thị, số thứ tự. */
export function BannerEditForm({ banner, defaultPosition = "slide" }: { banner?: BannerFull; defaultPosition?: BannerPosition }) {
  return (
    <FormFrame action={saveBannerItem} exitHref="/admin/banner">
      {(ctx) => <Fields banner={banner} defaultPosition={defaultPosition} ctx={ctx} />}
    </FormFrame>
  );
}

function Fields({ banner, defaultPosition, ctx }: { banner?: BannerFull; defaultPosition: BannerPosition; ctx: FrameCtx }) {
  const { fe } = ctx;
  const [pos, setPos] = useState<BannerPosition>(banner?.position ?? defaultPosition);
  const info = bannerPosition(pos);
  return (
    <>
      <input type="hidden" name="id" value={banner?.id ?? ""} />
      <Panel title="Thông tin banner">
        <div>
          <label htmlFor="position" className="label">Vị trí hiển thị</label>
          <select id="position" name="position" className="input" value={pos} onChange={(e) => setPos(e.target.value as BannerPosition)}>
            {BANNER_POSITIONS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </select>
          <p className="mt-1 text-xs text-muted">{info.note}</p>
        </div>
        <TextField id="title" label="Tiêu đề (vi)" defaultValue={banner?.title} maxLength={120} error={fe.title} placeholder="Tiêu đề (vi)"
          hint="Dùng làm mô tả thay thế (alt) cho ảnh, giúp người dùng đọc màn hình và SEO." />
        <TextField id="link" label="Link" defaultValue={banner?.link} maxLength={300} error={fe.link} placeholder="/khuyen-mai hoặc https://..."
          hint="Bắt đầu bằng / (trang trong website) hoặc https://. Để trống nếu ảnh không cần bấm." />
        <div>
          <p className="label">Hình ảnh</p>
          <ImageDrop key={pos} name="image" current={banner?.image} error={fe.image} hint={`${info.size} (jpg, png, webp, gif, avif; tối đa 5MB)`} />
        </div>
        <Toggle name="active" label="Hiển thị" defaultChecked={banner ? banner.active : true} />
        <div className="max-w-xs">
          <TextField id="sort" label="Số thứ tự" type="number" defaultValue={String(banner?.sort ?? 0)} hint="Số nhỏ hiển thị trước." error={fe.sort} />
        </div>
      </Panel>

      <div hidden={pos !== "slide"}>
        <Panel title="Slide chữ (chỉ dùng khi không có ảnh)">
          <p className="text-xs text-muted">Nếu đã có ảnh, ảnh được hiển thị nguyên khung và các ô dưới đây bị bỏ qua. Không có ảnh thì slide hiển thị nền màu cùng tiêu đề, mô tả và nút bấm.</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField id="subtitle" label="Mô tả ngắn" defaultValue={banner?.subtitle} maxLength={200} error={fe.subtitle} />
            <TextField id="cta_label" label="Chữ trên nút" defaultValue={banner?.cta_label ?? "Xem ngay"} maxLength={40} error={fe.cta_label} />
          </div>
          <div className="max-w-xs">
            <label htmlFor="theme" className="label">Màu nền</label>
            <select id="theme" name="theme" className="input" defaultValue={banner?.theme ?? "navy"}>
              <option value="navy">Xanh navy</option><option value="orange">Cam</option><option value="slate">Xám đậm</option>
            </select>
            <Err id="theme" msg={fe.theme} />
          </div>
        </Panel>
      </div>
    </>
  );
}
