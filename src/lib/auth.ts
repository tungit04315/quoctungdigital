import { SignJWT, jwtVerify } from "jose";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "gp_session";
const LONG_AGE = 60 * 60 * 24 * 14; // "Ghi nhớ đăng nhập"
const SHORT_AGE = 60 * 60 * 12;

export interface SessionUser { name: string; email: string }

const adminEmail = () => (process.env.ADMIN_EMAIL || "").trim().toLowerCase();

function secretKey(): Uint8Array {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 32) {
    if (process.env.NODE_ENV === "production") throw new Error("Thiếu SESSION_SECRET (tối thiểu 32 ký tự). Xem .env.example.");
    return new TextEncoder().encode("dev-only-secret-khong-dung-cho-production-0123456789");
  }
  return new TextEncoder().encode(s);
}

export async function createSession(email: string, remember: boolean): Promise<void> {
  const age = remember ? LONG_AGE : SHORT_AGE;
  const token = await new SignJWT({ fb: email }).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime(`${age}s`).sign(secretKey());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", ...(remember ? { maxAge: age } : {}),
  });
}

export async function destroySession(): Promise<void> {
  (await cookies()).delete(COOKIE);
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secretKey());
    // Đổi ADMIN_EMAIL thì phiên cũ hết hiệu lực.
    const admin = adminEmail();
    return admin && payload.fb === admin ? { name: "Quản trị viên", email: admin } : null;
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) redirect("/admin/dang-nhap");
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
  const h = await headers();
  return (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "local").trim();
}
