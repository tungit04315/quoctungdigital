"use server";

import { redirect } from "next/navigation";
import { clientKey, createSession, destroySession, getCurrentUser, rateLimit } from "@/lib/auth";
import { firebaseEnabled, verifyAdminPassword } from "@/lib/cms/firebase";
import { logAccess } from "@/lib/cms/stats";

export interface AdminState { ok?: boolean; error?: string }

export async function adminLogin(_prev: AdminState, fd: FormData): Promise<AdminState> {
  const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 120);
  const password = String(fd.get("password") ?? "").slice(0, 100);
  if (!firebaseEnabled()) return { error: "Chưa cấu hình Firebase. Hãy thêm biến môi trường theo .env.example." };
  if (!rateLimit(`login:${await clientKey()}`, 8, 600_000)) return { error: "Bạn thử quá nhiều lần. Vui lòng đợi vài phút." };
  try {
    if (!(await verifyAdminPassword(email, password))) { await logAccess("login_fail", email); return { error: "Email hoặc mật khẩu không đúng." }; }
    await createSession(email, fd.get("remember") === "on");
    await logAccess("login_ok", email);
  } catch (e) {
    console.error("Đăng nhập lỗi:", e);
    return { error: "Không đăng nhập được. Vui lòng thử lại." };
  }
  const next = String(fd.get("next") ?? "");
  redirect(/^\/admin(\/[\w-]+)*$/.test(next) ? next : "/admin");
}

export async function adminLogout(): Promise<void> {
  const user = await getCurrentUser();
  if (user) await logAccess("logout", user.email);
  await destroySession();
  redirect("/admin/dang-nhap");
}
