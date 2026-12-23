"use client";

import { FormFrame } from "./FormFrame";
import { ImageDrop, Panel, TextField } from "./ConfigKit";
import { RichEditor } from "./RichEditor";
import { saveBranding } from "@/app/admin/branding-actions";
import type { BrandingCfg } from "@/lib/settings";

/** Biểu mẫu Logo, Favicon và nội dung chân trang (có bộ công cụ soạn thảo). */
export function BrandingForm({ cfg }: { cfg: BrandingCfg }) {
  return (
    <FormFrame action={saveBranding} exitHref="/admin">
      {({ fe, markDirty }) => (
        <>
          <div className="grid gap-5 xl:grid-cols-2 xl:items-start">
            <Panel title="Logo">
              <ImageDrop name="logo" current={cfg.logo} error={fe.logo}
                hint="Khuyến nghị: chiều cao 80–120px, nền trong suốt (jpg, png, webp, gif, avif; tối đa 2MB)." />
              <p className="text-xs text-muted">Hiển thị ở đầu trang và chân trang. Đầu trang có nền xanh navy nên hãy dùng logo màu sáng hoặc nền trong suốt. Chưa tải logo: dùng chữ “Quốc Tùng Digital” mặc định.</p>
            </Panel>
            <Panel title="Favicon">
              <ImageDrop name="favicon" current={cfg.favicon} error={fe.favicon}
                hint="Khuyến nghị: ảnh vuông 512 × 512 px (png, webp, jpg; tối đa 1MB)." />
              <p className="text-xs text-muted">Biểu tượng trên tab trình duyệt và kết quả tìm kiếm. Định dạng .ico và .svg chưa được hỗ trợ; hãy dùng PNG. Trình duyệt có thể mất vài phút để hiển thị favicon mới.</p>
            </Panel>
          </div>

          <Panel title="Nội dung footer">
            <div>
              <label htmlFor="footer-editor" className="label">Nội dung giới thiệu ở cột đầu chân trang</label>
              <RichEditor id="footer-editor" name="footerHtml" defaultValue={cfg.footerHtml} onDirty={markDirty} />
              <p className="mt-1 text-xs text-muted">Để trống: hiển thị thông tin liên hệ mặc định (địa chỉ, hotline, email…) lấy từ Cấu hình chung. Các cột Danh mục, Chính sách, Hỗ trợ khách hàng vẫn giữ nguyên.</p>
            </div>
            <TextField id="copyright" label="Dòng bản quyền (dưới cùng)" defaultValue={cfg.copyright} maxLength={300} error={fe.copyright}
              hint="Dùng {year} cho năm hiện tại và {name} cho tên công ty." />
          </Panel>
        </>
      )}
    </FormFrame>
  );
}
