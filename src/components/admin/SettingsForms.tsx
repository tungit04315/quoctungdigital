"use client";

import { useState } from "react";
import { saveCompany, saveHotline, savePopup, saveSocial } from "@/app/admin/settings-actions";
import type { Company, HotlineCfg, PopupCfg, SocialCfg } from "@/lib/settings";
import { SOCIAL_TYPES } from "@/lib/settings-shared";
import { ColorField, ConfigForm, Err, ImageDrop, MockPage, Panel, SpacingFields, TextArea, TextField, Toggle } from "./ConfigKit";
import { Icon } from "./Icon";

const WARN = "Mã này được chạy trên mọi trang công khai của website. Chỉ dán mã từ nguồn bạn tin cậy.";

/* ---------------- Cấu hình chung ---------------- */
export function CompanyForm({ c }: { c: Company }) {
  return (
    <ConfigForm action={saveCompany}>
      {({ fe }) => (
        <>
          <Panel title="Cập nhật thông tin công ty">
            <TextField id="name" label="Tiêu đề (vi)" defaultValue={c.name} error={fe.name} />
            <TextField id="address" label="Địa chỉ (vi)" defaultValue={c.address} error={fe.address} />
            <p className="rounded-lg border border-line p-3 text-xs text-muted">
              Không có mục &ldquo;đường dẫn truy cập quản trị&rdquo;: các liên kết trong khu quản trị cố định ở <code>/admin</code> nên đổi đường dẫn sẽ làm hỏng điều hướng.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <TextField id="email" label="Email" type="email" defaultValue={c.email} error={fe.email} />
              <TextField id="hotline" label="Hotline" defaultValue={c.hotline} error={fe.hotline} hint="Nhiều số: ngăn cách bằng ' - '. Số đầu tiên dùng cho nút gọi." />
              <TextField id="phone" label="Điện thoại" defaultValue={c.phone} error={fe.phone} />
              <TextField id="phone1" label="Điện thoại 1" defaultValue={c.phone1} error={fe.phone1} />
              <TextField id="zalo" label="Zalo (liên kết)" defaultValue={c.zalo} error={fe.zalo} placeholder="https://zalo.me/..." />
              <TextField id="website" label="Website" defaultValue={c.website} error={fe.website} />
              <TextField id="fanpage" label="Fanpage" defaultValue={c.fanpage} error={fe.fanpage} />
              <TextField id="mapCoords" label="Tọa độ Google Map" defaultValue={c.mapCoords} error={fe.mapCoords} placeholder="10.8,106.6" />
              <TextField id="mapLink" label="Link Google Maps" defaultValue={c.mapLink} error={fe.mapLink} />
              <TextField id="workingHours" label="Giờ làm việc" defaultValue={c.workingHours} error={fe.workingHours} placeholder="8:00 - 17:00 (T2 - CN)" />
            </div>
          </Panel>
          <Panel title="Bản đồ & mã theo dõi">
            <TextArea id="mapIframe" label="Iframe Google" defaultValue={c.mapIframe} error={fe.mapIframe} rows={4} mono maxLength={4000}
              hint="Dán mã nhúng từ Google Maps (Chia sẻ → Nhúng bản đồ). Hệ thống chỉ lấy địa chỉ bản đồ (src) hợp lệ và tự dựng lại iframe an toàn." />
            <TextArea id="analytics" label="Google Analytics" defaultValue={c.analytics} error={fe.analytics} rows={7} mono hint={WARN} />
            <TextArea id="searchConsole" label="Google Webmaster Tool" defaultValue={c.searchConsole} error={fe.searchConsole} rows={2} mono maxLength={2000} hint="Thẻ meta xác minh quyền sở hữu; được xuất vào thẻ <head>." />
            <TextArea id="headJs" label="Head JS" defaultValue={c.headJs} error={fe.headJs} rows={6} mono hint={WARN} />
            <TextArea id="bodyJs" label="Body JS" defaultValue={c.bodyJs} error={fe.bodyJs} rows={8} mono hint={WARN} />
          </Panel>
          <Panel title="Tường lửa (Firewall)">
            <TextArea id="firewall" label="Config Firewall" defaultValue={c.firewall} error={fe.firewall} rows={8} mono maxLength={4000}
              hint="Chỉ chỉnh khi thực sự cần thiết. Chỉ áp dụng cho website bán hàng, không chặn khu quản trị." />
            <dl className="space-y-1 text-sm">
              {[["firewall", "true/false: bật hoặc tắt tường lửa"], ["ip_allow", "Danh sách IP được bỏ qua, ngăn cách bằng dấu phẩy"], ["ip_deny", "Danh sách IP bị cấm truy cập, ngăn cách bằng dấu phẩy"],
                ["max_connect", "Số kết nối tối đa được cho phép trong time_limit giây"], ["time_limit", "Khoảng thời gian (giây) để đếm max_connect"],
                ["time_wait", "Thời gian (giây) khóa IP khi vượt giới hạn"], ["max_lockcount", "Số lần bị khóa tối đa trước khi khóa vĩnh viễn (đến khi khởi động lại máy chủ)"], ["email_admin", "Email liên lạc với quản trị viên"]].map(([k, d]) => (
                <div key={k} className="flex flex-wrap gap-x-2"><dt className="font-mono font-bold">{k}:</dt><dd className="text-muted">{d}</dd></div>
              ))}
            </dl>
          </Panel>
        </>
      )}
    </ConfigForm>
  );
}

/* ---------------- Popup ---------------- */
export function PopupForm({ p }: { p: PopupCfg }) {
  return (
    <ConfigForm action={savePopup} encType="multipart/form-data">
      {({ fe }) => (
        <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
          <div className="space-y-5">
            <Panel title="Loại popup">
              <label className="flex items-center gap-2 text-sm"><input type="radio" checked readOnly /> Cơ bản</label>
            </Panel>
            <Panel title="Thông tin popup">
              <TextField id="title" label="Tiêu đề (vi)" defaultValue={p.title} error={fe.title} maxLength={200} />
              <TextArea id="content" label="Nội dung (vi)" defaultValue={p.content} rows={5} maxLength={2000} />
              <TextField id="link" label="Link (vi)" defaultValue={p.link} error={fe.link} placeholder="https://..." maxLength={500} />
            </Panel>
          </div>
          <div className="space-y-5">
            <Panel title="Hình ảnh popup">
              <ImageDrop name="image" current={p.image} error={fe.image} hint="Khuyến nghị: Width 800px - Height 500px (jpg, png, webp, gif, avif; tối đa 5MB)" />
            </Panel>
            <Panel title="Hiển thị popup">
              <div className="flex flex-wrap gap-x-8 gap-y-1">
                <Toggle name="enabled" label="Hiển thị" defaultChecked={p.enabled} />
                <Toggle name="repeat" label="Lặp lại" defaultChecked={p.repeat} />
              </div>
              <p className="text-xs text-muted">Lặp lại bật: popup hiện ở mọi lần tải trang. Tắt: chỉ hiện một lần trong mỗi phiên truy cập.</p>
            </Panel>
          </div>
        </div>
      )}
    </ConfigForm>
  );
}

/* ---------------- Nút hotline ---------------- */
function TemplatePick({ name, value, label, checked, children }: { name: string; value: number; label: string; checked: boolean; children: React.ReactNode }) {
  return (
    <label className="block cursor-pointer space-y-2">
      <MockPage>{children}</MockPage>
      <span className="flex items-center gap-2 text-sm font-medium"><input type="radio" name={name} value={value} defaultChecked={checked} /> {label}</span>
    </label>
  );
}
const dot = (bg: string) => ({ background: bg });

export function HotlineForm({ h }: { h: HotlineCfg }) {
  return (
    <ConfigForm action={saveHotline} encType="multipart/form-data">
      {({ fe }) => (
        <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
          <div className="space-y-5">
            <Panel title="Loại nút hotline">
              <p className="text-sm font-semibold">Chọn mẫu</p>
              <div className="grid gap-4 sm:grid-cols-3">
                <TemplatePick name="template" value={1} label="Mẫu 1" checked={h.template === 1}><span className="absolute bottom-3 right-3 h-8 w-8 rounded-full" style={dot(h.bgIcon)} /></TemplatePick>
                <TemplatePick name="template" value={2} label="Mẫu 2" checked={h.template === 2}><span className="absolute bottom-3 right-3 flex h-8 items-center gap-1 rounded-full pl-2 pr-0.5 text-[9px] font-bold text-white" style={dot(h.bgHotline)}>0900 000 000<span className="h-7 w-7 rounded-full bg-white/30" /></span></TemplatePick>
                <TemplatePick name="template" value={3} label="Mẫu 3" checked={h.template === 3}><><span className="absolute bottom-10 right-3 h-6 w-24 rounded-full" style={dot(h.bgHotline)} /><span className="absolute bottom-3 right-3 h-6 w-24 rounded-full" style={dot(h.bgHotline)} /></></TemplatePick>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <ColorField name="bgIcon" label="Background (icon)" defaultValue={h.bgIcon} />
                <ColorField name="bgHotline" label="Background (hotline)" defaultValue={h.bgHotline} />
                <ColorField name="textColor" label="Màu chữ" defaultValue={h.textColor} />
              </div>
              <p className="text-sm font-semibold">Thiết bị</p>
              <SpacingFields prefix="desktop" title="Desktop" init={h.desktop} />
              <SpacingFields prefix="mobile" title="Mobile" init={h.mobile} />
            </Panel>
            <Panel title="Thông tin điện thoại">
              <TextField id="title" label="Tiêu đề (vi)" defaultValue={h.title} maxLength={60} />
              <TextField id="phones" label="Điện thoại (vi)" defaultValue={h.phones} error={fe.phones} hint="Nếu nhiều hơn 1 số, ngăn cách bằng ' - ', ví dụ 0901 234 567 - 0912 345 678. Để trống sẽ dùng Hotline trong Cấu hình chung." />
            </Panel>
          </div>
          <div className="space-y-5">
            <Panel title="Hình ảnh điện thoại">
              <ImageDrop name="image" current={h.image} error={fe.image} hint="Khuyến nghị: 35px × 35px. Để trống sẽ dùng biểu tượng điện thoại mặc định." />
            </Panel>
            <Panel title="Hiển thị điện thoại"><Toggle name="enabled" label="Hiển thị" defaultChecked={h.enabled} /></Panel>
          </div>
        </div>
      )}
    </ConfigForm>
  );
}

/* ---------------- Nút mạng xã hội ---------------- */
export function SocialForm({ s }: { s: SocialCfg }) {
  const [rows, setRows] = useState(() => s.items.map((i, n) => ({ id: n, ...i })).concat(s.items.length ? [] : [{ id: 0, type: "zalo", url: "" }]));
  const [next, setNext] = useState(100);
  return (
    <ConfigForm action={saveSocial}>
      {({ fe }) => (
        <div className="grid gap-5 xl:grid-cols-[1.5fr_1fr]">
          <div className="space-y-5">
            <Panel title="Thông tin tiện ích">
              <p className="text-sm font-semibold">Chọn mẫu</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <TemplatePick name="template" value={1} label="Mẫu 1 (nút tròn)" checked={s.template === 1}><span className="absolute bottom-3 right-3 flex flex-col gap-1">{[0, 1, 2].map((i) => <span key={i} className="h-5 w-5 rounded-full" style={dot(s.bg)} />)}</span></TemplatePick>
                <TemplatePick name="template" value={2} label="Mẫu 2 (nút chữ)" checked={s.template === 2}><span className="absolute bottom-3 right-3 flex flex-col gap-1">{[0, 1, 2].map((i) => <span key={i} className="h-4 w-16 rounded" style={dot(s.bg)} />)}</span></TemplatePick>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <ColorField name="bg" label="Background" defaultValue={s.bg} />
                <ColorField name="textColor" label="Màu chữ" defaultValue={s.textColor} />
              </div>
              <SpacingFields prefix="desktop" title="Desktop" init={s.desktop} />
              <SpacingFields prefix="mobile" title="Mobile" init={s.mobile} />
            </Panel>
            <Panel title="Danh sách liên kết">
              <div className="space-y-3">
                {rows.map((r, n) => (
                  <div key={r.id} className="grid gap-2 sm:grid-cols-[170px_1fr_auto]">
                    <select name="item_type" className="input" aria-label={`Loại liên kết ${n + 1}`} value={r.type} onChange={(e) => setRows((x) => x.map((y) => (y.id === r.id ? { ...y, type: e.target.value } : y)))}>
                      {Object.entries(SOCIAL_TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    <div>
                      <input name="item_url" className="input" aria-label={`Liên kết ${n + 1}`} placeholder={r.type === "email" ? "ten@congty.vn" : "https://..."} maxLength={400} value={r.url} onChange={(e) => setRows((x) => x.map((y) => (y.id === r.id ? { ...y, url: e.target.value } : y)))} />
                      <Err id={`item_${n}`} msg={fe[`item_${n}`]} />
                    </div>
                    <button type="button" className="btn btn-outline !px-3" aria-label={`Xóa liên kết ${n + 1}`} onClick={() => setRows((x) => x.filter((y) => y.id !== r.id))}><Icon name="trash" size={17} /></button>
                  </div>
                ))}
              </div>
              <Err id="items" msg={fe.items} />
              <button type="button" className="btn btn-outline" disabled={rows.length >= 8} onClick={() => { setRows((x) => [...x, { id: next, type: "facebook", url: "" }]); setNext((n) => n + 1); }}><Icon name="plus" size={17} /> Thêm liên kết</button>
            </Panel>
          </div>
          <div><Panel title="Hiển thị tiện ích"><Toggle name="enabled" label="Hiển thị" defaultChecked={s.enabled} /></Panel></div>
        </div>
      )}
    </ConfigForm>
  );
}
