import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { seedIfEmpty } from "./seed";

const DATA_DIR = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR || (process.env.VERCEL ? "/tmp/data" : "./data"));

const SCHEMA = `
CREATE TABLE IF NOT EXISTS categories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'phone',
  sort INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS brands (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  brand_id INTEGER NOT NULL REFERENCES brands(id),
  short_desc TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  specs TEXT NOT NULL DEFAULT '[]',
  images TEXT NOT NULL DEFAULT '[]',
  condition TEXT NOT NULL DEFAULT 'new',
  warranty TEXT NOT NULL DEFAULT '12 tháng',
  featured INTEGER NOT NULL DEFAULT 0,
  is_new INTEGER NOT NULL DEFAULT 0,
  bestseller INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1,
  sale_ends_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand_id);
CREATE TABLE IF NOT EXISTS variants (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  storage TEXT NOT NULL DEFAULT '',
  color TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL,
  sale_price INTEGER,
  stock INTEGER NOT NULL DEFAULT 0,
  sku TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_variants_product ON variants(product_id);
CREATE TABLE IF NOT EXISTS coupons (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  type TEXT NOT NULL CHECK (type IN ('percent','fixed')),
  value INTEGER NOT NULL,
  min_order INTEGER NOT NULL DEFAULT 0,
  max_discount INTEGER,
  max_uses INTEGER,
  used INTEGER NOT NULL DEFAULT 0,
  starts_at TEXT,
  ends_at TEXT,
  active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer','admin')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS orders (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  user_id INTEGER REFERENCES users(id),
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  shipping_method TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  subtotal INTEGER NOT NULL,
  discount INTEGER NOT NULL DEFAULT 0,
  shipping_fee INTEGER NOT NULL DEFAULT 0,
  total INTEGER NOT NULL,
  coupon_code TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_orders_user ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_phone ON orders(phone);
CREATE TABLE IF NOT EXISTS order_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  variant_id INTEGER,
  product_id INTEGER,
  name TEXT NOT NULL,
  variant_label TEXT NOT NULL DEFAULT '',
  price INTEGER NOT NULL,
  qty INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'new',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS pages (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS banners (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  cta_label TEXT NOT NULL DEFAULT 'Xem ngay',
  link TEXT NOT NULL DEFAULT '/',
  image TEXT NOT NULL DEFAULT '',
  theme TEXT NOT NULL DEFAULT 'navy',
  sort INTEGER NOT NULL DEFAULT 0,
  active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS admin_access_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  email TEXT NOT NULL DEFAULT '',
  event TEXT NOT NULL,
  ip TEXT NOT NULL DEFAULT '',
  user_agent TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_access_log_user ON admin_access_log(user_id, id);
CREATE TABLE IF NOT EXISTS site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS page_views (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  ts TEXT NOT NULL DEFAULT (datetime('now')),
  vid TEXT NOT NULL,
  ip TEXT NOT NULL DEFAULT '',
  path TEXT NOT NULL DEFAULT '/',
  browser TEXT NOT NULL DEFAULT '',
  device TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_page_views_ts ON page_views(ts);
CREATE TABLE IF NOT EXISTS seo_meta (
  scope TEXT NOT NULL CHECK (scope IN ('route','page','category','product')),
  key TEXT NOT NULL,
  seo_title TEXT NOT NULL DEFAULT '',
  seo_keywords TEXT NOT NULL DEFAULT '',
  seo_description TEXT NOT NULL DEFAULT '',
  main_keyword TEXT NOT NULL DEFAULT '',
  robots_index INTEGER NOT NULL DEFAULT 1,
  robots_flags TEXT NOT NULL DEFAULT '',
  schema_json TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (scope, key)
);
`;


declare global {
  var __giftDb: Database.Database | undefined;
}

/**
 * Migration cộng thêm cho kho ảnh (bảng media, media_folders) và nhập ảnh đã có trong thư mục upload.
 * Idempotent; được gọi khi mở DB và cả từ lib/media.ts, để kết nối DB đang mở sẵn (ví dụ dev server) vẫn tự có bảng.
 */
export function ensureMediaSchema(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS media (
      name TEXT PRIMARY KEY,
      original_name TEXT NOT NULL DEFAULT '',
      folder TEXT NOT NULL DEFAULT '',
      size INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS media_folders (
      name TEXT PRIMARY KEY,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_media_folder ON media(folder, created_at);
  `);
  try {
    const dir = path.join(DATA_DIR, "uploads");
    if (fs.existsSync(dir)) {
      const known = new Set((db.prepare("SELECT name FROM media").all() as { name: string }[]).map((r) => r.name));
      const ins = db.prepare("INSERT OR IGNORE INTO media (name, original_name, size, created_at) VALUES (?, ?, ?, ?)");
      db.transaction(() => {
        for (const f of fs.readdirSync(dir)) {
          if (known.has(f) || !/^[a-f0-9]{24}\.(jpg|png|webp|gif|avif)$/.test(f)) continue;
          const st = fs.statSync(path.join(dir, f));
          ins.run(f, f, st.size, st.mtime.toISOString().slice(0, 19).replace("T", " "));
        }
      })();
    }
  } catch { /* không chặn khởi động nếu không đọc được thư mục ảnh */ }
}

function open(): Database.Database {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const db = new Database(path.join(DATA_DIR, "giftpro.db"));
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");
  db.exec(SCHEMA);
  // Migration cộng thêm (không xóa/đổi dữ liệu cũ): hồ sơ quản trị mở rộng.
  const cols = (db.prepare("PRAGMA table_info(users)").all() as { name: string }[]).map((c) => c.name);
  for (const [col, def] of [["gender", "TEXT NOT NULL DEFAULT ''"], ["birthday", "TEXT NOT NULL DEFAULT ''"], ["avatar", "TEXT NOT NULL DEFAULT ''"]] as const) {
    if (!cols.includes(col)) db.exec(`ALTER TABLE users ADD COLUMN ${col} ${def}`);
  }
  // Migration cộng thêm: danh mục 3 cấp (parent_id), nhãn "Mới" và ẩn/hiện. Dữ liệu cũ giữ nguyên (thành danh mục cấp 1).
  const catCols = (db.prepare("PRAGMA table_info(categories)").all() as { name: string }[]).map((c) => c.name);
  for (const [col, def] of [["parent_id", "INTEGER REFERENCES categories(id) ON DELETE SET NULL"], ["is_new", "INTEGER NOT NULL DEFAULT 0"], ["active", "INTEGER NOT NULL DEFAULT 1"]] as const) {
    if (!catCols.includes(col)) db.exec(`ALTER TABLE categories ADD COLUMN ${col} ${def}`);
  }
  db.exec("CREATE INDEX IF NOT EXISTS idx_categories_parent ON categories(parent_id)");
  // Migration cộng thêm: mã sản phẩm và thông tin ảnh (tiêu đề từng ảnh, có ảnh đại diện riêng hay không).
  const prodCols = (db.prepare("PRAGMA table_info(products)").all() as { name: string }[]).map((c) => c.name);
  for (const [col, def] of [["code", "TEXT NOT NULL DEFAULT ''"], ["image_meta", "TEXT NOT NULL DEFAULT '{}'"]] as const) {
    if (!prodCols.includes(col)) db.exec(`ALTER TABLE products ADD COLUMN ${col} ${def}`);
  }
  // Migration cộng thêm: trang nội dung có mô tả, ảnh đại diện, ẩn/hiện và thứ tự (dữ liệu cũ giữ nguyên, mặc định đang hiển thị).
  const pageCols = (db.prepare("PRAGMA table_info(pages)").all() as { name: string }[]).map((c) => c.name);
  for (const [col, def] of [["description", "TEXT NOT NULL DEFAULT ''"], ["image", "TEXT NOT NULL DEFAULT ''"], ["active", "INTEGER NOT NULL DEFAULT 1"], ["sort", "INTEGER NOT NULL DEFAULT 0"]] as const) {
    if (!pageCols.includes(col)) db.exec(`ALTER TABLE pages ADD COLUMN ${col} ${def}`);
  }
  // Migration cộng thêm: vị trí banner (slide = slideshow chính; side1/side2 = hai banner bên phải). Dữ liệu cũ mặc định là slide.
  const bannerCols = (db.prepare("PRAGMA table_info(banners)").all() as { name: string }[]).map((c) => c.name);
  if (!bannerCols.includes("position")) db.exec("ALTER TABLE banners ADD COLUMN position TEXT NOT NULL DEFAULT 'slide'");
  // Migration cộng thêm: khu vực nhận hàng (tỉnh/thành, quận/huyện) và nhãn giao hàng/thanh toán tại thời điểm đặt (đơn cũ để trống).
  const orderCols = (db.prepare("PRAGMA table_info(orders)").all() as { name: string }[]).map((c) => c.name);
  for (const col of ["ship_province_code", "ship_province", "ship_district_code", "ship_district", "shipping_label", "payment_label"]) {
    if (!orderCols.includes(col)) db.exec(`ALTER TABLE orders ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`);
  }
  ensureMediaSchema(db);
  return db;
}

export function getDb(): Database.Database {
  if (!globalThis.__giftDb) {
    globalThis.__giftDb = open();
    // Khởi tạo dữ liệu mẫu và tài khoản admin ở lần chạy đầu tiên.
    seedIfEmpty(globalThis.__giftDb);
  }
  return globalThis.__giftDb;
}

export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
