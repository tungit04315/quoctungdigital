import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getDb } from "./db";
import { firebaseEnabled } from "./cms/firebase";

const COOKIE = "gp_session";
const MAX_AGE = 60 * 60 * 24 * 14; // 14 ngày

export interface SessionUser { id: number; name: string; email: string; phone: string; address: string; role: "customer" | "admin" }

function secretKey(): Uint8Array {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Thiếu SESSION_SECRET (tối thiểu 32 ký tự). Xem .env.example.");
    }
    return new TextEncoder().encode("dev-only-secret-khong-dung-cho-production-0123456789");
  }
  return new TextEncoder().encode(s);
}

const secureCookie = () => (process.env.NEXT_PUBLIC_SITE_URL || "").startsWith("https://");

// remember = true: cookie 14 ngày (mặc định, giữ nguyên hành vi cũ).
// remember = false: cookie phiên (đóng trình duyệt là hết) và token chỉ có hiệu lực 12 giờ.
const SHORT_AGE = 60 * 60 * 12;

// userId = 0 cùng email: phiên quản trị xác thực bằng Firebase.
export async function createSession(userId: number, remember = true, email?: string): Promise<void> {
  const age = remember ? MAX_AGE : SHORT_AGE;
  const token = await new SignJWT({ uid: userId, ...(email ? { fb: email } : {}) })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${age}s`)
    .sign(secretKey());
  const jar = await cookies();
  jar.set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: secureCookie(), path: "/", ...(remember ? { maxAge: MAX_AGE } : {}) });
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    if (firebaseEnabled()) {
      // Đổi ADMIN_EMAIL thì phiên cũ hết hiệu lực; không nhận phiên của tài khoản SQLite.
      const admin = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
      if (!admin || payload.fb !== admin) return null;
      return { id: 0, name: "Quản trị viên", email: admin, phone: "", address: "", role: "admin" };
    }
    if (payload.fb) return null;
    const user = getDb()
      .prepare("SELECT id, name, email, phone, address, role FROM users WHERE id = ?")
      .get(Number(payload.uid)) as SessionUser | undefined;
    return user ?? null;
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await getCurrentUser();
  // Chưa đăng nhập: chuyển tới trang đăng nhập. Đã đăng nhập nhưng không phải admin: trả 404
  // (không chuyển hướng, tránh vòng lặp với trang đăng nhập và không lộ sự tồn tại của trang quản trị).
  if (!user) redirect("/admin/dang-nhap");
  if (user.role !== "admin") notFound();
  return user;
}

// ---- Giới hạn tần suất đơn giản (trong bộ nhớ, theo tiến trình) ----
const hits = new Map<string, number[]>();
export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= max) { hits.set(key, list); return false; }
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) { for (const [k, v] of hits) if (v.every((t) => now - t >= windowMs)) hits.delete(k); }
  return true;
}

export async function clientKey(): Promise<string> {
  const { headers } = await import("next/headers");
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "local").trim();
}

// ---- Nhật ký truy cập quản trị (đăng nhập thành công/thất bại, đăng xuất, đổi mật khẩu) ----
export type AccessEvent = "login_ok" | "login_fail" | "logout" | "password_changed";

export async function logAccess(event: AccessEvent, userId: number | null, email: string): Promise<void> {
  try {
    const { headers } = await import("next/headers");
    const h = await headers();
    const ip = (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "local").trim().slice(0, 64);
    const ua = (h.get("user-agent") || "").slice(0, 200);
    getDb()
      .prepare("INSERT INTO admin_access_log (user_id, email, event, ip, user_agent) VALUES (?, ?, ?, ?, ?)")
      .run(userId, email.slice(0, 120), event, ip, ua);
    // Giữ bảng gọn: chỉ giữ 2000 dòng gần nhất.
    getDb().prepare("DELETE FROM admin_access_log WHERE id <= (SELECT MAX(id) FROM admin_access_log) - 2000").run();
  } catch {
    // Ghi log lỗi không được làm hỏng luồng đăng nhập.
  }
}
