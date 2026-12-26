export interface Field {
  name: string;
  label: string;
  type: "text" | "textarea" | "lines" | "image" | "number" | "bool" | "ref" | "date" | "rich";
  required?: boolean;
  /** type "ref": lấy tên từ danh sách này. */
  ref?: string;
  help?: string;
}

export interface Collection { label: string; desc: string; title: string; fields: Field[] }

const sort: Field = { name: "sort", label: "Thứ tự", type: "number" };
const active: Field = { name: "active", label: "Hiển thị", type: "bool" };
const text = (name: string, label: string, required = false): Field => ({ name, label, type: "text", required });
const image: Field = { name: "image", label: "Ảnh", type: "image" };
const body: Field = { name: "body", label: "Nội dung trang chi tiết", type: "rich" };
const seo: Field[] = [
  { name: "seoTitle", label: "SEO: tiêu đề", type: "text", help: "Để trống sẽ dùng tiêu đề." },
  { name: "seoDesc", label: "SEO: mô tả", type: "textarea", help: "Để trống sẽ dùng mô tả ngắn." },
];
const desc: Field = { name: "desc", label: "Mô tả ngắn", type: "textarea" };

/** Mỗi mục là một bộ sưu tập Firestore, có sẵn trang thêm / xem / sửa / xoá. */
export const COLLECTIONS: Record<string, Collection> = {
  menu: { label: "Menu", desc: "Menu đầu trang và menu mở rộng.", title: "label", fields: [
    text("label", "Tên mục", true), text("href", "Liên kết (ví dụ #hm-contact hoặc /du-an/…)", true),
    { name: "parent", label: "Thuộc mục cha", type: "ref", ref: "menu" },
    { name: "inHeader", label: "Hiện trên thanh đầu trang", type: "bool" }, sort, active] },
  services: { label: "Dịch vụ", desc: "Khối Dịch vụ và ô chọn nhu cầu trong form.", title: "title", fields: [text("title", "Tên dịch vụ", true), desc, image, body, ...seo, sort, active] },
  projects: { label: "Dự án", desc: "Khối dự án nổi bật.", title: "title", fields: [text("title", "Tên dự án", true), desc, image, body, ...seo, sort, active] },
  packageGroups: { label: "Nhóm bảng giá", desc: "Các tab của bảng giá.", title: "name", fields: [text("name", "Tên nhóm", true), sort, active] },
  packages: { label: "Gói giá", desc: "Các gói trong từng nhóm.", title: "name", fields: [
    { name: "group", label: "Nhóm", type: "ref", ref: "packageGroups", required: true }, text("name", "Tên gói", true), image,
    { name: "features", label: "Quyền lợi (mỗi dòng một ý)", type: "lines" }, text("price", "Dòng giá (ví dụ Giá chỉ : 8.000.000 vnđ)"), sort, active] },
  newsCategories: { label: "Danh mục tin", desc: "Các tab của khối tin tức.", title: "name", fields: [text("name", "Tên danh mục", true), sort, active] },
  posts: { label: "Bài viết", desc: "Khối Blogs, mới nhất xếp trước.", title: "title", fields: [
    text("title", "Tiêu đề", true), { name: "category", label: "Danh mục", type: "ref", ref: "newsCategories", required: true },
    { name: "date", label: "Ngày đăng", type: "date" }, desc, image, body, ...seo, active] },
  feedback: { label: "Đánh giá khách hàng", desc: "Ảnh tin nhắn, đánh giá thực tế.", title: "name", fields: [text("name", "Ghi chú / tên khách", true), image, sort, active] },
  partners: { label: "Đối tác", desc: "Logo đối tác.", title: "name", fields: [text("name", "Tên đối tác", true), image, sort, active] },
  showcase: { label: "Hoạt động nổi bật", desc: "Dải ảnh hoạt động.", title: "name", fields: [text("name", "Tên", true), image, sort, active] },
  customers: { label: "Hình ảnh khách hàng", desc: "Tường ảnh khách hàng.", title: "name", fields: [text("name", "Tên khách hàng", true), text("note", "Ghi chú (đơn vị, ngành)"), image, sort, active] },
};

/** Khối trên trang chủ: sửa chữ, ảnh và ẩn/hiện, sắp xếp. */
export const BLOCKS: Record<string, string> = {
  hero: "Banner đầu trang", wall: "Dải dự án 3D", say: "Lời giới thiệu", intro: "Về chúng tôi và số liệu", globe: "Đối tác toàn cầu", showcase: "Hoạt động nổi bật",
  services: "Dịch vụ", reel: "Video giới thiệu", why: "Lý do chọn", projects: "Dự án", ticker: "Chữ chạy", customers: "Khách hàng",
  packages: "Bảng giá", process: "Quy trình", app: "Phần mềm quản lý", feedback: "Đánh giá", partners: "Đối tác", news: "Tin tức",
  epic: "Khẩu hiệu cuối trang", contact: "Liên hệ", footer: "Chân trang", header: "Đầu trang", overlays: "Thanh nút nổi",
};
export const FIXED_BLOCKS = ["header", "overlays"];

export interface SettingGroup { title: string; desc: string; fields: Field[] }
/** Mỗi nhóm là một trang cấu hình riêng; tất cả lưu chung trong config/settings. */
export const SETTING_GROUPS: Record<string, SettingGroup> = {
  "cau-hinh": { title: "Cấu hình chung", desc: "Thông tin liên hệ, video giới thiệu và mã xác minh. Để trống sẽ dùng giá trị mặc định.", fields: [
    text("email", "Email"), text("address", "Địa chỉ"), text("video", "Video giới thiệu (liên kết tệp .mp4)"), text("gsc", "Mã xác minh Google Search Console"),
    { name: "aiOn", label: "Hiện nút Trợ lý AI trên trang chủ", type: "bool" }] },
  "giao-dien": { title: "Logo & Favicon", desc: "Ảnh thương hiệu dùng trên toàn website.", fields: [
    { name: "logo", label: "Logo", type: "image" }, { name: "favicon", label: "Favicon", type: "image" }] },
  hotline: { title: "Cấu hình điện thoại", desc: "Số dùng cho nút gọi và hiển thị trên website.", fields: [text("phone", "Số điện thoại"), text("phoneDisplay", "Số điện thoại hiển thị")] },
  "mang-xa-hoi": { title: "Cấu hình mạng xã hội", desc: "Liên kết phải bắt đầu bằng https://", fields: [
    text("zalo", "Liên kết Zalo"), text("facebook", "Liên kết Facebook"), text("messenger", "Liên kết Messenger"), text("tiktok", "Liên kết TikTok"), text("youtube", "Liên kết YouTube")] },
  popup: { title: "Cấu hình popup", desc: "Hộp quảng cáo hiện khi khách mở trang chủ (mỗi phiên một lần).", fields: [
    { name: "popupOn", label: "Bật popup", type: "bool" }, text("popupTitle", "Tiêu đề"), text("popupLink", "Liên kết khi bấm"), { name: "popupImage", label: "Ảnh popup", type: "image" }] },
  "seo-trang-chu": { title: "SEO trang chủ", desc: "Tiêu đề, mô tả và ảnh khi chia sẻ.", fields: [
    text("seoTitle", "SEO: tiêu đề trang chủ"), { name: "seoDesc", label: "SEO: mô tả", type: "textarea" }, { name: "ogImage", label: "Ảnh khi chia sẻ", type: "image" }] },
};

/** Trang chi tiết công khai của từng danh sách (dùng cho nút "Xem" và trang SEO). */
export const DETAIL_PATHS: Record<string, string> = { services: "dich-vu", projects: "du-an", posts: "tin-tuc" };

export type Row = Record<string, string | number | boolean> & { id: string };
export interface BlockConfig { hidden?: boolean; order?: number; overrides?: [string, string][] }
export interface Content {
  settings: Record<string, string>;
  blocks: Record<string, BlockConfig>;
  /** Chỉ chứa danh sách đã được quản lý trong CMS; danh sách chưa có ở đây giữ nội dung mẫu. */
  lists: Record<string, Row[]>;
}
