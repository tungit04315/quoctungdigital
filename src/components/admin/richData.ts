import { FONT_STACKS } from "@/lib/html";

/** Dữ liệu tĩnh cho thanh công cụ soạn thảo: phông chữ, kiểu chữ, emoji, ký tự đặc biệt, mẫu nội dung. */

export const FONT_OPTIONS: [string, string][] = [
  ["Arial", FONT_STACKS["arial"]], ["Verdana", FONT_STACKS["verdana"]], ["Tahoma", FONT_STACKS["tahoma"]],
  ["Trebuchet MS", FONT_STACKS["trebuchet ms"]], ["Times New Roman", FONT_STACKS["times new roman"]],
  ["Georgia", FONT_STACKS["georgia"]], ["Courier New", FONT_STACKS["courier new"]], ["Comic Sans MS", FONT_STACKS["comic sans ms"]],
];

/** Kiểu chữ nhanh (ô "Kiểu"): bọc phần đang chọn trong span/code có định dạng sẵn. */
export const INLINE_STYLES: { id: string; label: string; open: string; close: string }[] = [
  { id: "nhan-manh", label: "Nhấn mạnh (đậm, đỏ)", open: '<span style="color:#dc2626;font-weight:700">', close: "</span>" },
  { id: "to-sang", label: "Tô sáng (nền vàng)", open: '<span style="background-color:#fde68a">', close: "</span>" },
  { id: "gia-km", label: "Giá khuyến mãi", open: '<span style="color:#dc2626;font-size:24px;font-weight:700">', close: "</span>" },
  { id: "ghi-chu", label: "Ghi chú nhỏ", open: '<span style="color:#6b7280;font-size:12px">', close: "</span>" },
  { id: "ma", label: "Mã (đơn cách)", open: "<code>", close: "</code>" },
];

export const EMOJIS = ("😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 😉 😍 🥰 😘 😋 😎 🤩 🥳 😏 😌 🤔 😐 😴 😢 😭 😡 😱 😳 🙄 " +
  "👍 👎 👌 ✌️ 🤞 👏 🙏 💪 👋 👉 👈 ☝️ 🤝 ❤️ 💔 💯 🔥 ✨ ⭐ 🌟 🎉 🎁 🏆 ✅ ❌ ⚠️ ❓ ❗ 💡 " +
  "📱 💻 🎧 🔋 🔌 📷 ⌚ 🖥️ 🖨️ 📞 ☎️ ✉️ 📦 🚚 🛒 💰 💳 🏷️ 🔒 🔔 📍 🕒 📅").split(" ");

export const SPECIAL_CHARS = ("₫ € £ ¥ $ ¢ © ® ™ ° ± × ÷ ≈ ≠ ≤ ≥ ∞ √ π Ω µ α β ½ ¼ ¾ ² ³ ‰ § ¶ † ‡ • ◦ … – — ‘ ’ “ ” « » ‹ › ← → ↑ ↓ ↔ ⇒ ✓ ✗ ★ ☆ ♥ ♦ ♣ ♠ ♪ ☎ ✉ ✂ ☀ ☁ ☂ ✔ ✘ № ℃ ℉ ¿ ¡").split(" ");

const td = (s: string) => `<td>${s}</td>`;
const specRows = [["Màn hình", "6.1 inch, OLED, 120Hz"], ["Chip xử lý", "…"], ["RAM / Bộ nhớ", "8GB / 256GB"], ["Camera sau", "48MP + 12MP"], ["Camera trước", "12MP"], ["Pin / Sạc", "4000mAh, sạc nhanh 30W"], ["Hệ điều hành", "…"]];

export const TEMPLATES: { id: string; name: string; desc: string; html: string }[] = [
  {
    id: "thong-so", name: "Bảng thông số kỹ thuật", desc: "Bảng 2 cột: tên thông số và giá trị, sẵn các dòng thường dùng.",
    html: `<h3>Thông số kỹ thuật</h3><table><tbody>${specRows.map(([a, b]) => `<tr>${td(`<strong>${a}</strong>`)}${td(b)}</tr>`).join("")}</tbody></table><p><br></p>`,
  },
  {
    id: "noi-bat", name: "Điểm nổi bật", desc: "Tiêu đề kèm danh sách các ưu điểm chính của sản phẩm.",
    html: "<h3>Điểm nổi bật</h3><ul><li><strong>Thiết kế:</strong> mô tả ngắn…</li><li><strong>Hiệu năng:</strong> mô tả ngắn…</li><li><strong>Camera:</strong> mô tả ngắn…</li><li><strong>Pin:</strong> mô tả ngắn…</li></ul><p><br></p>",
  },
  {
    id: "bao-hanh", name: "Chính sách bảo hành", desc: "Các mục bảo hành, đổi trả thường gặp, chỉnh lại theo cửa hàng.",
    html: "<h3>Chính sách bảo hành</h3><ul><li>Bảo hành chính hãng 12 tháng.</li><li>Lỗi nhà sản xuất: 1 đổi 1 trong 30 ngày đầu.</li><li>Hỗ trợ cài đặt, kiểm tra miễn phí trọn đời.</li></ul><blockquote>Vui lòng giữ hóa đơn và hộp máy để được bảo hành nhanh nhất.</blockquote><p><br></p>",
  },
  {
    id: "khuyen-mai", name: "Khối khuyến mãi", desc: "Khung trích dẫn nổi bật cho ưu đãi, kèm giá khuyến mãi.",
    html: '<blockquote><p><strong style="color:#dc2626">ƯU ĐÃI THÁNG NÀY</strong></p><p>Giá chỉ <span style="color:#dc2626;font-size:24px;font-weight:700">0₫</span> — tặng kèm phụ kiện trị giá …</p><p><span style="color:#6b7280;font-size:12px">Áp dụng đến hết ngày …</span></p></blockquote><p><br></p>',
  },
  {
    id: "huong-dan", name: "Hướng dẫn mua hàng", desc: "Danh sách các bước đặt hàng đánh số.",
    html: "<h3>Hướng dẫn mua hàng</h3><ol><li>Chọn sản phẩm và bấm “Thêm vào giỏ”.</li><li>Vào giỏ hàng, kiểm tra số lượng và mã giảm giá.</li><li>Điền thông tin nhận hàng, chọn phương thức giao và thanh toán.</li><li>Bấm “Đặt hàng”, nhân viên sẽ gọi xác nhận.</li></ol><p><br></p>",
  },
];

export const SHORTCUTS: [string, string][] = [
  ["Ctrl/⌘ + B", "In đậm"], ["Ctrl/⌘ + I", "In nghiêng"], ["Ctrl/⌘ + U", "Gạch chân"],
  ["Ctrl/⌘ + Z", "Hoàn tác"], ["Ctrl/⌘ + Shift + Z (hoặc Ctrl + Y)", "Làm lại"],
  ["Ctrl/⌘ + A", "Chọn tất cả"], ["Ctrl/⌘ + V", "Dán (tự lọc định dạng thừa)"],
  ["Esc", "Đóng hộp thoại / thoát toàn màn hình"], ["Bấm đúp vào ảnh", "Mở “Thuộc tính của ảnh”"],
];
