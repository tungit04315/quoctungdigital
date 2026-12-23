import type Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import crypto from "node:crypto";

/**
 * DỮ LIỆU MẪU: danh mục, sản phẩm và giá dưới đây chỉ để cửa hàng chạy được ngay.
 * Chủ cửa hàng cần cập nhật giá, tồn kho, ảnh thật trong trang quản trị (/admin) trước khi bán thật.
 */

type Spec = [string, string];
interface SeedVariant { storage?: string; color?: string; price: number; sale?: number; stock: number }
interface SeedProduct {
  name: string; cat: string; brand: string; short: string; desc: string; specs: Spec[];
  warranty?: string; condition?: "new" | "used";
  featured?: boolean; isNew?: boolean; best?: boolean; saleDays?: number;
  variants: SeedVariant[];
}

export function slugify(input: string): string {
  return input
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d").replace(/Đ/g, "d")
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

const CATEGORIES = [
  { slug: "dien-thoai", name: "Điện thoại", kind: "phone", description: "Điện thoại iPhone, Samsung và các thương hiệu chính hãng, giá cập nhật hằng ngày." },
  { slug: "may-tinh-bang", name: "Máy tính bảng", kind: "tablet", description: "iPad, Galaxy Tab phục vụ học tập, làm việc và giải trí." },
  { slug: "laptop", name: "Laptop", kind: "laptop", description: "MacBook và laptop Windows cho học tập, văn phòng, đồ họa." },
  { slug: "dong-ho-thong-minh", name: "Đồng hồ thông minh", kind: "watch", description: "Apple Watch, Galaxy Watch theo dõi sức khỏe và thể thao." },
  { slug: "tai-nghe", name: "Tai nghe", kind: "audio", description: "AirPods, Galaxy Buds và tai nghe không dây chính hãng." },
  { slug: "phu-kien", name: "Phụ kiện", kind: "accessory", description: "Sạc, cáp, ốp lưng, pin dự phòng và phụ kiện công nghệ." },
];

const BRANDS = ["Apple", "Samsung", "Xiaomi", "ASUS", "Lenovo", "Dell", "Anker"];

const PRODUCTS: SeedProduct[] = [
  {
    name: "iPhone 16 Pro Max", cat: "dien-thoai", brand: "Apple", featured: true, best: true, saleDays: 14,
    short: "Màn hình Super Retina XDR 6.9 inch, chip A18 Pro, camera 48MP.",
    desc: "iPhone 16 Pro Max chính hãng VN/A, nguyên seal, kích hoạt bảo hành điện tử. Màn hình lớn 6.9 inch, chip A18 Pro mạnh mẽ và hệ thống camera chuyên nghiệp.",
    specs: [["Màn hình", "6.9 inch Super Retina XDR OLED"], ["Chip", "Apple A18 Pro"], ["Camera sau", "48MP + 48MP + 12MP"], ["Camera trước", "12MP"], ["Cổng sạc", "USB-C"], ["Hệ điều hành", "iOS"]],
    variants: [
      { storage: "256GB", color: "Titan Sa Mạc", price: 30990000, sale: 29490000, stock: 5 },
      { storage: "256GB", color: "Titan Tự Nhiên", price: 30990000, sale: 29490000, stock: 3 },
      { storage: "512GB", color: "Titan Đen", price: 36990000, sale: 35290000, stock: 2 },
    ],
  },
  {
    name: "iPhone 16", cat: "dien-thoai", brand: "Apple", featured: true, best: true,
    short: "Chip A18, nút Điều khiển Camera, màn hình 6.1 inch.",
    desc: "iPhone 16 chính hãng VN/A với chip A18, nút Điều khiển Camera mới và thời lượng pin cải thiện.",
    specs: [["Màn hình", "6.1 inch Super Retina XDR OLED"], ["Chip", "Apple A18"], ["Camera sau", "48MP + 12MP"], ["Camera trước", "12MP"], ["Cổng sạc", "USB-C"], ["Hệ điều hành", "iOS"]],
    variants: [
      { storage: "128GB", color: "Đen", price: 22490000, sale: 20990000, stock: 8 },
      { storage: "128GB", color: "Xanh Lưu Ly", price: 22490000, sale: 20990000, stock: 4 },
      { storage: "256GB", color: "Hồng", price: 25490000, stock: 3 },
    ],
  },
  {
    name: "iPhone 15", cat: "dien-thoai", brand: "Apple", best: true,
    short: "Dynamic Island, camera 48MP, cổng USB-C.",
    desc: "iPhone 15 chính hãng VN/A, màn hình Dynamic Island và camera chính 48MP.",
    specs: [["Màn hình", "6.1 inch Super Retina XDR OLED"], ["Chip", "Apple A16 Bionic"], ["Camera sau", "48MP + 12MP"], ["Cổng sạc", "USB-C"], ["Hệ điều hành", "iOS"]],
    variants: [
      { storage: "128GB", color: "Đen", price: 18990000, sale: 17490000, stock: 6 },
      { storage: "128GB", color: "Hồng", price: 18990000, sale: 17490000, stock: 0 },
    ],
  },
  {
    name: "Samsung Galaxy S25 Ultra", cat: "dien-thoai", brand: "Samsung", featured: true, isNew: true, saleDays: 10,
    short: "Snapdragon 8 Elite for Galaxy, bút S Pen, camera 200MP.",
    desc: "Galaxy S25 Ultra chính hãng Samsung Việt Nam, bảo hành 12 tháng, tích hợp Galaxy AI.",
    specs: [["Màn hình", "6.9 inch Dynamic AMOLED 2X"], ["Chip", "Snapdragon 8 Elite for Galaxy"], ["Camera sau", "200MP + 50MP + 10MP + 50MP"], ["Pin", "5000 mAh"], ["Bút S Pen", "Có"]],
    variants: [
      { storage: "256GB", color: "Xám Titan", price: 33990000, sale: 31990000, stock: 4 },
      { storage: "512GB", color: "Đen Titan", price: 37990000, sale: 35990000, stock: 2 },
    ],
  },
  {
    name: "Samsung Galaxy A56 5G", cat: "dien-thoai", brand: "Samsung", isNew: true,
    short: "Màn hình Super AMOLED 6.7 inch, pin 5000 mAh, sạc nhanh 45W.",
    desc: "Galaxy A56 5G phân khúc tầm trung, hiệu năng ổn định, bảo hành chính hãng.",
    specs: [["Màn hình", "6.7 inch Super AMOLED 120Hz"], ["Camera sau", "50MP + 12MP + 5MP"], ["Pin", "5000 mAh"], ["Sạc nhanh", "45W"]],
    variants: [
      { storage: "128GB", color: "Xám", price: 11990000, sale: 10990000, stock: 10 },
      { storage: "256GB", color: "Xanh Nhạt", price: 13490000, stock: 5 },
    ],
  },
  {
    name: "Xiaomi Redmi Note 14 Pro", cat: "dien-thoai", brand: "Xiaomi", best: true,
    short: "Màn hình AMOLED 6.67 inch, camera 200MP, sạc nhanh 45W.",
    desc: "Redmi Note 14 Pro dành cho khách hàng ưu tiên cấu hình và giá tốt.",
    specs: [["Màn hình", "6.67 inch AMOLED 120Hz"], ["Camera sau", "200MP + 8MP + 2MP"], ["Pin", "5500 mAh"], ["Sạc nhanh", "45W"]],
    variants: [
      { storage: "256GB", color: "Đen", price: 7990000, sale: 7290000, stock: 12 },
      { storage: "256GB", color: "Tím", price: 7990000, sale: 7290000, stock: 6 },
    ],
  },
  {
    name: "iPad 11 inch (A16) WiFi", cat: "may-tinh-bang", brand: "Apple", featured: true, best: true,
    short: "Chip A16, màn hình Liquid Retina 11 inch, USB-C.",
    desc: "iPad 11 inch chip A16 phù hợp học tập và giải trí, hỗ trợ Apple Pencil USB-C.",
    specs: [["Màn hình", "11 inch Liquid Retina"], ["Chip", "Apple A16"], ["Kết nối", "WiFi"], ["Cổng sạc", "USB-C"]],
    variants: [
      { storage: "128GB", color: "Bạc", price: 9990000, sale: 9490000, stock: 7 },
      { storage: "256GB", color: "Xanh", price: 13490000, stock: 3 },
    ],
  },
  {
    name: "iPad Air 11 inch (M3) WiFi", cat: "may-tinh-bang", brand: "Apple", isNew: true,
    short: "Chip Apple M3, màn hình Liquid Retina 11 inch.",
    desc: "iPad Air M3 mạnh mẽ cho học tập, sáng tạo nội dung và làm việc di động.",
    specs: [["Màn hình", "11 inch Liquid Retina"], ["Chip", "Apple M3"], ["Kết nối", "WiFi"], ["Cổng sạc", "USB-C"]],
    variants: [
      { storage: "128GB", color: "Xám Không Gian", price: 16490000, sale: 15790000, stock: 4 },
      { storage: "256GB", color: "Xanh Dương", price: 19490000, stock: 2 },
    ],
  },
  {
    name: "Samsung Galaxy Tab S10 FE", cat: "may-tinh-bang", brand: "Samsung",
    short: "Màn hình 10.9 inch, bút S Pen đi kèm, chống nước IP68.",
    desc: "Galaxy Tab S10 FE phục vụ học tập và ghi chú, đi kèm bút S Pen.",
    specs: [["Màn hình", "10.9 inch LCD 90Hz"], ["Bút S Pen", "Đi kèm"], ["Chống nước", "IP68"]],
    variants: [
      { storage: "128GB", color: "Xám", price: 11990000, sale: 10990000, stock: 5 },
    ],
  },
  {
    name: "MacBook Air 13 inch (M4)", cat: "laptop", brand: "Apple", featured: true, best: true, saleDays: 21,
    short: "Chip Apple M4, RAM 16GB, màn hình Liquid Retina 13.6 inch.",
    desc: "MacBook Air M4 mỏng nhẹ, pin cả ngày, phù hợp sinh viên và nhân viên văn phòng.",
    specs: [["Màn hình", "13.6 inch Liquid Retina"], ["Chip", "Apple M4"], ["RAM", "16GB"], ["Pin", "Lên đến 18 giờ"], ["Trọng lượng", "1.24 kg"]],
    variants: [
      { storage: "256GB", color: "Xanh Đêm", price: 27990000, sale: 25990000, stock: 3 },
      { storage: "512GB", color: "Bạc", price: 32990000, sale: 30990000, stock: 2 },
    ],
  },
  {
    name: "ASUS Vivobook 15 X1504", cat: "laptop", brand: "ASUS", isNew: true,
    short: "Intel Core i5, RAM 16GB, SSD 512GB, màn hình 15.6 inch FHD.",
    desc: "Laptop văn phòng cấu hình cân bằng, hiệu năng ổn định cho công việc hằng ngày.",
    specs: [["CPU", "Intel Core i5"], ["RAM", "16GB"], ["Ổ cứng", "SSD 512GB"], ["Màn hình", "15.6 inch FHD"]],
    variants: [{ storage: "512GB", color: "Bạc", price: 14990000, sale: 13990000, stock: 6 }],
  },
  {
    name: "Lenovo IdeaPad Slim 3", cat: "laptop", brand: "Lenovo",
    short: "Ryzen 5, RAM 16GB, SSD 512GB, màn hình 15.6 inch.",
    desc: "Laptop học tập và văn phòng giá hợp lý, thiết kế gọn nhẹ.",
    specs: [["CPU", "AMD Ryzen 5"], ["RAM", "16GB"], ["Ổ cứng", "SSD 512GB"], ["Màn hình", "15.6 inch FHD"]],
    variants: [{ storage: "512GB", color: "Xám", price: 13490000, stock: 4 }],
  },
  {
    name: "Dell Inspiron 15 3530", cat: "laptop", brand: "Dell",
    short: "Intel Core i5 thế hệ 13, RAM 16GB, SSD 512GB.",
    desc: "Laptop Dell bền bỉ cho công việc văn phòng, bảo hành chính hãng.",
    specs: [["CPU", "Intel Core i5-1335U"], ["RAM", "16GB"], ["Ổ cứng", "SSD 512GB"], ["Màn hình", "15.6 inch FHD 120Hz"]],
    variants: [{ storage: "512GB", color: "Bạc", price: 15990000, sale: 14990000, stock: 3 }],
  },
  {
    name: "Apple Watch Series 10 GPS 42mm", cat: "dong-ho-thong-minh", brand: "Apple", featured: true, best: true,
    short: "Màn hình lớn sáng hơn, thiết kế mỏng nhẹ, theo dõi sức khỏe toàn diện.",
    desc: "Apple Watch Series 10 chính hãng, theo dõi nhịp tim, giấc ngủ và hoạt động thể chất.",
    specs: [["Kích thước", "42mm"], ["Kết nối", "GPS"], ["Chống nước", "50m"], ["Cảm biến", "Nhịp tim, SpO2, nhiệt độ cổ tay"]],
    variants: [
      { color: "Đen Bóng", price: 10490000, sale: 9790000, stock: 5 },
      { color: "Hồng Vàng", price: 10490000, sale: 9790000, stock: 2 },
    ],
  },
  {
    name: "Samsung Galaxy Watch7 44mm", cat: "dong-ho-thong-minh", brand: "Samsung", isNew: true,
    short: "Theo dõi sức khỏe nâng cao, pin trâu, tích hợp Galaxy AI.",
    desc: "Galaxy Watch7 chính hãng Samsung, hỗ trợ đo thành phần cơ thể và theo dõi giấc ngủ.",
    specs: [["Kích thước", "44mm"], ["Màn hình", "Super AMOLED"], ["Chống nước", "5ATM + IP68"]],
    variants: [{ color: "Xanh Lá", price: 8990000, sale: 7990000, stock: 4 }],
  },
  {
    name: "Apple AirPods Pro 2 (USB-C)", cat: "tai-nghe", brand: "Apple", featured: true, best: true,
    short: "Chống ồn chủ động, Âm thanh Không gian, hộp sạc USB-C.",
    desc: "AirPods Pro 2 chính hãng Apple, chống ồn chủ động và chế độ Xuyên âm thích ứng.",
    specs: [["Chống ồn", "Chủ động (ANC)"], ["Chip", "Apple H2"], ["Hộp sạc", "USB-C, MagSafe"]],
    variants: [{ color: "Trắng", price: 6290000, sale: 5590000, stock: 10 }],
  },
  {
    name: "Apple AirPods 4", cat: "tai-nghe", brand: "Apple", isNew: true,
    short: "Thiết kế mới thoải mái, âm thanh Không gian, hộp sạc USB-C.",
    desc: "AirPods 4 chính hãng, thiết kế mới vừa tai và chất âm cải thiện.",
    specs: [["Chip", "Apple H2"], ["Hộp sạc", "USB-C"], ["Kháng nước", "IP54"]],
    variants: [{ color: "Trắng", price: 3490000, sale: 3190000, stock: 8 }],
  },
  {
    name: "Samsung Galaxy Buds3", cat: "tai-nghe", brand: "Samsung",
    short: "Thiết kế mới, chống ồn chủ động, kết nối ổn định.",
    desc: "Galaxy Buds3 chính hãng Samsung, tối ưu cho điện thoại Galaxy.",
    specs: [["Chống ồn", "Chủ động (ANC)"], ["Kháng nước", "IP57"]],
    variants: [{ color: "Bạc", price: 3990000, sale: 3490000, stock: 6 }],
  },
  {
    name: "Củ sạc nhanh Anker 30W USB-C", cat: "phu-kien", brand: "Anker", best: true,
    short: "Sạc nhanh 30W, nhỏ gọn, phù hợp iPhone và Android.",
    desc: "Củ sạc Anker chính hãng, bảo vệ quá nhiệt và quá dòng, bảo hành 18 tháng.",
    warranty: "18 tháng",
    specs: [["Công suất", "30W"], ["Cổng", "USB-C"]],
    variants: [{ color: "Trắng", price: 450000, sale: 390000, stock: 30 }],
  },
  {
    name: "Cáp sạc USB-C to USB-C 1m", cat: "phu-kien", brand: "Anker",
    short: "Cáp bện chống đứt, hỗ trợ sạc nhanh 60W.",
    desc: "Cáp USB-C bền bỉ cho điện thoại, máy tính bảng và laptop.",
    warranty: "12 tháng",
    specs: [["Chiều dài", "1m"], ["Công suất tối đa", "60W"]],
    variants: [{ color: "Đen", price: 250000, stock: 40 }],
  },
  {
    name: "Pin dự phòng Anker 10.000mAh", cat: "phu-kien", brand: "Anker",
    short: "Dung lượng 10.000mAh, sạc nhanh 20W, thiết kế gọn nhẹ.",
    desc: "Pin sạc dự phòng Anker chính hãng, tiện mang theo khi di chuyển.",
    warranty: "18 tháng",
    specs: [["Dung lượng", "10.000mAh"], ["Công suất", "20W"]],
    variants: [{ color: "Đen", price: 790000, sale: 690000, stock: 15 }],
  },
  {
    name: "Ốp lưng iPhone 16 Pro Max trong suốt", cat: "phu-kien", brand: "Apple",
    short: "Chống sốc, trong suốt, ôm sát thân máy.",
    desc: "Ốp lưng bảo vệ máy khỏi va đập, giữ nguyên vẻ đẹp của iPhone.",
    warranty: "1 đổi 1 trong 7 ngày",
    specs: [["Tương thích", "iPhone 16 Pro Max"], ["Chất liệu", "TPU + PC"]],
    variants: [{ color: "Trong suốt", price: 199000, stock: 50 }],
  },
];

const PAGES: Record<string, { title: string; content: string }> = {
  "gioi-thieu": {
    title: "Giới thiệu GiftPro",
    content: `GiftPro là cửa hàng bán lẻ điện thoại, máy tính bảng, laptop, đồng hồ thông minh và phụ kiện công nghệ tại TP. Hồ Chí Minh.

Chúng tôi tập trung vào sản phẩm chính hãng, giá bán minh bạch, tư vấn đúng nhu cầu và hỗ trợ sau bán hàng rõ ràng.

## Thông tin liên hệ
Địa chỉ: TP. Hồ Chí Minh.
Điện thoại: 0900.000.000.
Email: admin@example.com.`,
  },
  "chinh-sach-giao-hang": {
    title: "Chính sách giao hàng",
    content: `GiftPro hỗ trợ giao hàng nội thành TP. Hồ Chí Minh và toàn quốc.

## Phương thức giao hàng
Nhận tại cửa hàng: miễn phí. Giao nhanh nội thành TP.HCM: phí 30.000đ. Giao toàn quốc: phí 40.000đ.
Đơn hàng từ 5.000.000đ được miễn phí giao hàng.

## Thời gian dự kiến
Nội thành TP.HCM: trong ngày hoặc ngày kế tiếp sau khi đơn được xác nhận. Toàn quốc: 2–5 ngày làm việc tùy khu vực.

## Kiểm tra hàng
Quý khách vui lòng kiểm tra tình trạng sản phẩm khi nhận hàng. Nếu có sai lệch, liên hệ ngay 0900.000.000 để được hỗ trợ.`,
  },
  "chinh-sach-thanh-toan": {
    title: "Chính sách thanh toán",
    content: `## Hình thức thanh toán
Thanh toán khi nhận hàng (COD), chuyển khoản ngân hàng hoặc thanh toán trực tiếp tại cửa hàng.

## Chuyển khoản
Sau khi đặt hàng, nhân viên sẽ liên hệ xác nhận đơn và gửi thông tin tài khoản chính thức. Quý khách không chuyển khoản vào bất kỳ tài khoản nào chưa được cửa hàng xác nhận qua số điện thoại 0900.000.000.`,
  },
  "chinh-sach-bao-hanh": {
    title: "Chính sách bảo hành",
    content: `## Thời gian bảo hành
Sản phẩm được bảo hành theo thời hạn ghi trên trang chi tiết sản phẩm và theo chính sách của nhà sản xuất.

## Điều kiện bảo hành
Sản phẩm còn trong thời hạn bảo hành, có thông tin mua hàng tại GiftPro, tem và số serial/IMEI còn nguyên vẹn.

## Trường hợp không áp dụng
Sản phẩm bị rơi vỡ, vào nước, can thiệp phần cứng hoặc phần mềm trái phép.

Liên hệ 0900.000.000 để được hướng dẫn tiếp nhận bảo hành.`,
  },
  "chinh-sach-doi-tra": {
    title: "Chính sách đổi trả",
    content: `## Điều kiện đổi trả
Sản phẩm bị lỗi do nhà sản xuất được hỗ trợ đổi hoặc bảo hành theo quy định. Sản phẩm phải còn đầy đủ hộp, phụ kiện và quà tặng kèm (nếu có).

## Cách thức
Liên hệ 0900.000.000 hoặc email admin@example.com, cung cấp mã đơn hàng và mô tả vấn đề để được hướng dẫn.

Thời hạn và điều kiện chi tiết áp dụng theo từng nhóm sản phẩm và được cửa hàng thông báo khi xác nhận đơn.`,
  },
  "chinh-sach-bao-mat": {
    title: "Chính sách bảo mật thông tin",
    content: `## Thông tin chúng tôi thu thập
Họ tên, số điện thoại, email, địa chỉ nhận hàng và nội dung liên hệ mà quý khách cung cấp khi đặt hàng hoặc gửi yêu cầu.

## Mục đích sử dụng
Xử lý đơn hàng, giao hàng, hỗ trợ bảo hành và tư vấn. Chúng tôi không bán thông tin của quý khách cho bên thứ ba.

## Bảo vệ thông tin
Mật khẩu tài khoản được mã hóa. Quyền truy cập dữ liệu khách hàng chỉ dành cho quản trị viên được phân quyền.

## Quyền của quý khách
Quý khách có thể yêu cầu xem, chỉnh sửa hoặc xóa thông tin cá nhân bằng cách liên hệ admin@example.com.`,
  },
  "dieu-khoan-mua-hang": {
    title: "Điều khoản mua hàng",
    content: `Khi đặt hàng tại website GiftPro, quý khách đồng ý với các điều khoản sau.

## Giá và tồn kho
Giá hiển thị là giá bán tại thời điểm đặt hàng. Cửa hàng có quyền từ chối hoặc liên hệ điều chỉnh đơn hàng trong trường hợp sản phẩm hết hàng hoặc sai sót giá hiển thị.

## Xác nhận đơn
Đơn hàng chỉ có hiệu lực sau khi cửa hàng liên hệ xác nhận.

## Thông tin khách hàng
Quý khách cam kết cung cấp thông tin chính xác để cửa hàng liên hệ và giao hàng.`,
  },
  "huong-dan-mua-hang": {
    title: "Hướng dẫn mua hàng",
    content: `## Các bước đặt hàng
1. Tìm sản phẩm bằng ô tìm kiếm hoặc danh mục.
2. Chọn phiên bản (dung lượng, màu sắc) và bấm "Thêm vào giỏ".
3. Vào giỏ hàng, kiểm tra sản phẩm và nhập mã giảm giá (nếu có).
4. Nhập thông tin người nhận, chọn phương thức giao hàng và thanh toán.
5. Bấm "Đặt hàng" và lưu lại mã đơn hàng.

## Tra cứu đơn hàng
Vào mục "Tra cứu đơn hàng", nhập mã đơn và số điện thoại đã dùng khi đặt hàng.

## Cần tư vấn?
Gọi 0900.000.000 để được nhân viên hỗ trợ.`,
  },
};

export function seedIfEmpty(db: Database.Database): void {
  const hasCategories = db.prepare("SELECT COUNT(*) AS n FROM categories").get() as { n: number };
  if (hasCategories.n === 0) seedCatalog(db);
  seedAdmin(db);
}

function seedCatalog(db: Database.Database): void {
  const insertCategory = db.prepare("INSERT INTO categories (slug, name, kind, description, sort) VALUES (?, ?, ?, ?, ?)");
  const insertBrand = db.prepare("INSERT INTO brands (slug, name) VALUES (?, ?)");
  const insertProduct = db.prepare(
    `INSERT INTO products (slug, name, category_id, brand_id, short_desc, description, specs, images, condition, warranty, featured, is_new, bestseller, sale_ends_at)
     VALUES (@slug, @name, @category_id, @brand_id, @short_desc, @description, @specs, '[]', @condition, @warranty, @featured, @is_new, @bestseller, @sale_ends_at)`,
  );
  const insertVariant = db.prepare(
    "INSERT INTO variants (product_id, storage, color, price, sale_price, stock, sku) VALUES (?, ?, ?, ?, ?, ?, ?)",
  );
  const insertPage = db.prepare("INSERT OR IGNORE INTO pages (slug, title, content) VALUES (?, ?, ?)");
  const insertBanner = db.prepare("INSERT INTO banners (title, subtitle, cta_label, link, theme, sort) VALUES (?, ?, ?, ?, ?, ?)");
  const insertCoupon = db.prepare("INSERT INTO coupons (code, type, value, min_order, max_discount, max_uses) VALUES (?, ?, ?, ?, ?, ?)");

  const tx = db.transaction(() => {
    const catId = new Map<string, number>();
    CATEGORIES.forEach((c, i) => {
      const r = insertCategory.run(c.slug, c.name, c.kind, c.description, i);
      catId.set(c.slug, Number(r.lastInsertRowid));
    });
    const brandId = new Map<string, number>();
    BRANDS.forEach((b) => {
      const r = insertBrand.run(slugify(b), b);
      brandId.set(b, Number(r.lastInsertRowid));
    });

    for (const p of PRODUCTS) {
      const ends = p.saleDays ? new Date(Date.now() + p.saleDays * 86400_000).toISOString() : null;
      const r = insertProduct.run({
        slug: slugify(p.name),
        name: p.name,
        category_id: catId.get(p.cat)!,
        brand_id: brandId.get(p.brand)!,
        short_desc: p.short,
        description: p.desc,
        specs: JSON.stringify(p.specs),
        condition: p.condition ?? "new",
        warranty: p.warranty ?? "12 tháng",
        featured: p.featured ? 1 : 0,
        is_new: p.isNew ? 1 : 0,
        bestseller: p.best ? 1 : 0,
        sale_ends_at: ends,
      });
      const pid = Number(r.lastInsertRowid);
      p.variants.forEach((v, i) => {
        insertVariant.run(pid, v.storage ?? "", v.color ?? "", v.price, v.sale ?? null, v.stock, `${slugify(p.name).toUpperCase().slice(0, 12)}-${i + 1}`);
      });
    }

    for (const [slug, page] of Object.entries(PAGES)) insertPage.run(slug, page.title, page.content);

    insertBanner.run("Săn deal điện thoại chính hãng", "Giá cập nhật hằng ngày – bảo hành rõ ràng tại GiftPro", "Xem điện thoại", "/danh-muc/dien-thoai", "navy", 0);
    insertBanner.run("MacBook & iPad cho học tập, làm việc", "Tư vấn cấu hình phù hợp nhu cầu và ngân sách", "Khám phá ngay", "/danh-muc/laptop", "orange", 1);
    insertBanner.run("Phụ kiện chính hãng giá tốt", "Sạc, cáp, pin dự phòng, ốp lưng đầy đủ", "Mua phụ kiện", "/danh-muc/phu-kien", "slate", 2);

    insertCoupon.run("TUNG50K", "fixed", 50000, 1000000, null, null);
    insertCoupon.run("WELCOME5", "percent", 5, 3000000, 500000, 100);
  });
  tx();
}

function seedAdmin(db: Database.Database): void {
  const admin = db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").get();
  if (admin) return;
  const email = (process.env.ADMIN_EMAIL || "admin@example.com").toLowerCase();
  let password = process.env.ADMIN_PASSWORD || "";
  const generated = !password;
  if (generated) password = crypto.randomBytes(9).toString("base64url");
  db.prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'admin')").run(
    "Quản trị viên",
    email,
    bcrypt.hashSync(password, 12),
  );
  if (generated) {
    console.log("\n[GiftPro] Đã tạo tài khoản quản trị. Hãy lưu lại, mật khẩu chỉ hiển thị MỘT LẦN:");
    console.log(`  Email: ${email}\n  Mật khẩu: ${password}\n`);
  }
}
