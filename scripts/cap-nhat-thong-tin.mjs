// Cập nhật trang nội dung và banner mẫu trong database sang Quốc Tùng Digital. Chạy: node scripts/cap-nhat-thong-tin.mjs
import Database from "better-sqlite3";
import path from "node:path";

const file = path.join(process.env.DATA_DIR || "data", "giftpro.db");
const db = new Database(file, { fileMustExist: true });
await db.backup(file + ".bak");

const pages = {
  "gioi-thieu": [
    "Giới thiệu Quốc Tùng Digital",
    "Quốc Tùng Digital cung cấp dịch vụ marketing online.\n\n## Thông tin liên hệ\nĐịa chỉ: Hiệp Thành 13, Phường Tân Thới Hiệp, Thành phố Hồ Chí Minh.\nĐiện thoại, Zalo: 0776.114.101.\nEmail: quoctung.work@gmail.com.\nGiờ làm việc: 24h."
  ],
  "chinh-sach-giao-hang": [
    "Quy trình triển khai dịch vụ",
    "## Các bước thực hiện\n1. Tiếp nhận yêu cầu.\n2. Tư vấn và thống nhất phạm vi, chi phí, thời gian.\n3. Triển khai.\n4. Báo cáo và bàn giao theo thỏa thuận.\n\nLiên hệ 0776.114.101 (điện thoại, Zalo) hoặc email quoctung.work@gmail.com."
  ],
  "chinh-sach-thanh-toan": [
    "Chính sách thanh toán",
    "## Thanh toán\nChi phí, hình thức và tiến độ thanh toán được thống nhất trước khi triển khai.\n\n## Lưu ý\nVui lòng xác nhận thông tin tài khoản qua số 0776.114.101 trước khi chuyển khoản."
  ],
  "chinh-sach-bao-hanh": [
    "Chính sách hỗ trợ dịch vụ",
    "## Hỗ trợ\nPhạm vi và thời gian hỗ trợ được thực hiện theo thỏa thuận của từng dịch vụ.\n\nLiên hệ 0776.114.101 (điện thoại, Zalo) hoặc email quoctung.work@gmail.com."
  ],
  "chinh-sach-doi-tra": [
    "Chính sách hủy và hoàn phí",
    "## Điều kiện\nViệc hủy dịch vụ và hoàn phí được thực hiện theo thỏa thuận đã thống nhất trước khi triển khai.\n\nLiên hệ 0776.114.101 (điện thoại, Zalo) hoặc email quoctung.work@gmail.com."
  ],
  "chinh-sach-bao-mat": [
    "Chính sách bảo mật thông tin",
    "## Thông tin chúng tôi thu thập\nHọ tên, số điện thoại, email và nội dung mà quý khách cung cấp khi gửi yêu cầu.\n\n## Mục đích sử dụng\nTư vấn, cung cấp dịch vụ và hỗ trợ. Chúng tôi không bán thông tin của quý khách cho bên thứ ba.\n\n## Quyền của quý khách\nQuý khách có thể yêu cầu xem, chỉnh sửa hoặc xóa thông tin cá nhân qua email quoctung.work@gmail.com."
  ],
  "dieu-khoan-mua-hang": [
    "Điều khoản sử dụng dịch vụ",
    "Khi đăng ký dịch vụ của Quốc Tùng Digital, quý khách đồng ý với các điều khoản sau.\n\n## Xác nhận dịch vụ\nDịch vụ chỉ được triển khai sau khi hai bên thống nhất phạm vi và chi phí.\n\n## Thông tin khách hàng\nQuý khách cam kết cung cấp thông tin chính xác."
  ],
  "huong-dan-mua-hang": [
    "Hướng dẫn đăng ký dịch vụ",
    "## Các bước đăng ký\n1. Gửi yêu cầu tư vấn.\n2. Trao đổi nhu cầu với chúng tôi.\n3. Xác nhận phạm vi và chi phí.\n\nLiên hệ 0776.114.101 (điện thoại, Zalo) hoặc email quoctung.work@gmail.com."
  ]
};
const banners = [
  [
    "Săn deal điện thoại chính hãng",
    "Dịch vụ marketing online",
    "Đồng hành cùng doanh nghiệp của bạn – Quốc Tùng Digital"
  ],
  [
    "MacBook & iPad cho học tập, làm việc",
    "Tư vấn theo nhu cầu",
    "Trao đổi mục tiêu và ngân sách trước khi triển khai"
  ],
  [
    "Phụ kiện chính hãng giá tốt",
    "Hỗ trợ 24h",
    "Gọi hoặc nhắn Zalo 0776.114.101"
  ]
];
const sample = /GiftPro|0900\.000\.000|admin@example\.com/; // chỉ sửa trang còn nội dung mẫu

let p = 0, b = 0;
for (const [slug, [title, content]] of Object.entries(pages)) {
  const row = db.prepare("SELECT title, content FROM pages WHERE slug = ?").get(slug);
  if (row && sample.test(row.title + row.content))
    p += db.prepare("UPDATE pages SET title = ?, content = ? WHERE slug = ?").run(title, content, slug).changes;
}
for (const [old, title, subtitle] of banners)
  b += db.prepare("UPDATE banners SET title = ?, subtitle = ?, cta_label = 'Liên hệ', link = '/lien-he' WHERE title = ?").run(title, subtitle, old).changes;
console.log(`Đã cập nhật ${p} trang, ${b} banner. Bản sao lưu: ${file}.bak`);
