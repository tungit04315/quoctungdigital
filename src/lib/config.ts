export const SITE = {
  name: "Quốc Tùng Digital",
  legalName: "Quốc Tùng Digital",
  tagline: "Dịch vụ marketing online",
  phone: "0776114101",
  phoneDisplay: "0776.114.101",
  email: "quoctung.work@gmail.com",
  address: "Hiệp Thành 13, Phường Tân Thới Hiệp, Thành phố Hồ Chí Minh",
  city: "TP. Hồ Chí Minh",
  zalo: process.env.NEXT_PUBLIC_ZALO_URL || "https://zalo.me/0776114101",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  gscVerification: process.env.NEXT_PUBLIC_GSC_VERIFICATION || "",
  currency: "VND",
} as const;

export const SHIPPING_METHODS = [
  { id: "store", label: "Nhận tại cửa hàng", fee: 0, note: "Miễn phí, nhận hàng sau khi được xác nhận" },
  { id: "hcm", label: "Giao nhanh nội thành TP.HCM", fee: 30000, note: "Dự kiến trong ngày hoặc ngày kế tiếp" },
  { id: "national", label: "Giao toàn quốc", fee: 40000, note: "Dự kiến 2–5 ngày làm việc" },
] as const;

export const PAYMENT_METHODS = [
  { id: "cod", label: "Thanh toán khi nhận hàng (COD)" },
  { id: "transfer", label: "Chuyển khoản ngân hàng (cửa hàng liên hệ gửi thông tin)" },
  { id: "store", label: "Thanh toán tại cửa hàng" },
] as const;

export const FREE_SHIPPING_THRESHOLD = 5_000_000;

export const ORDER_STATUSES = [
  { id: "pending", label: "Chờ xác nhận" },
  { id: "confirmed", label: "Đã xác nhận" },
  { id: "shipping", label: "Đang giao hàng" },
  { id: "completed", label: "Hoàn tất" },
  { id: "cancelled", label: "Đã hủy" },
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number]["id"];

export function statusLabel(id: string) {
  return ORDER_STATUSES.find((s) => s.id === id)?.label ?? id;
}
