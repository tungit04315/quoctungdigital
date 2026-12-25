import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

const emulator = () => Boolean(process.env.FIRESTORE_EMULATOR_HOST);

/** Đủ biến môi trường thì dùng Firebase; thiếu thì website chạy như cũ (SQLite + nội dung mẫu). */
export const firebaseEnabled = () =>
  Boolean(process.env.FIREBASE_PROJECT_ID && (emulator() || (process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY)));

export function db(): Firestore {
  if (!getApps().length) {
    const projectId = process.env.FIREBASE_PROJECT_ID!;
    initializeApp(
      emulator()
        ? { projectId }
        : {
            projectId,
            credential: cert({
              projectId,
              clientEmail: process.env.FIREBASE_CLIENT_EMAIL!,
              // Chấp nhận cả khoá dán xuống dòng thật lẫn dạng "\n", có hoặc không có ngoặc kép.
              privateKey: process.env.FIREBASE_PRIVATE_KEY!.replace(/^"|"$/g, "").replace(/\\n/g, "\n"),
            }),
          },
    );
  }
  return getFirestore();
}

/** Kiểm tra email/mật khẩu bằng Firebase Authentication. Chỉ email ADMIN_EMAIL được vào quản trị. */
export async function verifyAdminPassword(email: string, password: string): Promise<boolean> {
  if (email !== (process.env.ADMIN_EMAIL || "").trim().toLowerCase()) return false;
  const host = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  const base = host ? `http://${host}/identitytoolkit.googleapis.com` : "https://identitytoolkit.googleapis.com";
  const res = await fetch(`${base}/v1/accounts:signInWithPassword?key=${process.env.FIREBASE_WEB_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, returnSecureToken: true }),
    cache: "no-store",
  });
  if (!res.ok) console.warn("Firebase Auth:", (await res.json().catch(() => null))?.error?.message ?? res.status);
  return res.ok;
}

/** Đổi mật khẩu tài khoản quản trị: xác thực mật khẩu hiện tại rồi cập nhật trên Firebase Authentication. */
export async function changePassword(email: string, current: string, next: string): Promise<"ok" | "sai" | "loi"> {
  const host = process.env.FIREBASE_AUTH_EMULATOR_HOST;
  const base = host ? `http://${host}/identitytoolkit.googleapis.com` : "https://identitytoolkit.googleapis.com";
  const call = (method: string, body: object) =>
    fetch(`${base}/v1/accounts:${method}?key=${process.env.FIREBASE_WEB_API_KEY}`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), cache: "no-store",
    });
  const signIn = await call("signInWithPassword", { email, password: current, returnSecureToken: true });
  if (!signIn.ok) return "sai";
  const { idToken } = await signIn.json();
  return (await call("update", { idToken, password: next, returnSecureToken: false })).ok ? "ok" : "loi";
}
