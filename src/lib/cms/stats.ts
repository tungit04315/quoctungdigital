// Thống kê lượt xem (một tài liệu mỗi ngày) và nhật ký truy cập quản trị.
import { FieldValue } from "firebase-admin/firestore";
import { headers } from "next/headers";
import { db, firebaseEnabled } from "./firebase";

const BOT_RE = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|wget|python|axios|node-fetch/i;
const vnNow = () => new Date(Date.now() + 7 * 3600_000);
const dayKey = (d: Date) => d.toISOString().slice(0, 10);

export function parseUa(ua: string) {
  const device = /iPad|Tablet|Android(?!.*Mobile)/i.test(ua) ? "Tablet" : /Mobi|iPhone|Android/i.test(ua) ? "Mobile" : "Desktop";
  const browser = /coc_coc_browser/i.test(ua) ? "Cốc Cốc" : /Edg\//.test(ua) ? "Edge" : /Firefox|FxiOS/i.test(ua) ? "Firefox"
    : /Chrome|CriOS/i.test(ua) ? "Chrome" : /Safari/i.test(ua) ? "Safari" : "Khác";
  return { browser, device };
}

export async function recordView(ua: string): Promise<void> {
  if (!firebaseEnabled() || !ua || BOT_RE.test(ua)) return;
  const { browser, device } = parseUa(ua);
  const one = FieldValue.increment(1);
  await db().collection("visits").doc(dayKey(vnNow())).set({ total: one, browsers: { [browser]: one }, devices: { [device]: one } }, { merge: true });
}

interface Day { total?: number; browsers?: Record<string, number>; devices?: Record<string, number> }

export async function visitStats(year: number, month: number) {
  const now = vnNow();
  const ym = `${year}-${String(month).padStart(2, "0")}`;
  const days = new Date(year, month, 0).getDate();
  const monthKeys = Array.from({ length: days }, (_, i) => `${ym}-${String(i + 1).padStart(2, "0")}`);
  const weekKeys = Array.from({ length: 7 }, (_, i) => dayKey(new Date(now.getTime() - i * 86400_000)));
  const keys = [...new Set([...monthKeys, ...weekKeys])];
  const snaps = await db().getAll(...keys.map((k) => db().collection("visits").doc(k)));
  const data = new Map(snaps.map((s) => [s.id, (s.data() ?? {}) as Day]));
  const total = (k: string) => data.get(k)?.total ?? 0;
  const daily = monthKeys.map(total);
  const monthTotal = daily.reduce((a, b) => a + b, 0);
  const share = (field: "browsers" | "devices") => {
    const sum: Record<string, number> = {};
    for (const k of monthKeys) for (const [n, v] of Object.entries(data.get(k)?.[field] ?? {})) sum[n] = (sum[n] ?? 0) + v;
    return Object.entries(sum).sort((a, b) => b[1] - a[1]).map(([name, v]) => ({ name, pct: monthTotal ? Math.round((v / monthTotal) * 10000) / 100 : 0 }));
  };
  return {
    today: total(dayKey(now)), week: weekKeys.reduce((a, k) => a + total(k), 0), month: monthTotal,
    monthLabel: `${String(month).padStart(2, "0")}/${year}`, daily, browsers: share("browsers"), devices: share("devices"),
  };
}

export function vnYearMonth() {
  const d = vnNow();
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
}

export type AccessEvent = "login_ok" | "login_fail" | "logout" | "password_changed";

export async function logAccess(event: AccessEvent, email: string): Promise<void> {
  try {
    const h = await headers();
    await db().collection("accessLog").add({
      event, email: email.slice(0, 120), createdAt: new Date().toISOString(),
      ip: (h.get("x-forwarded-for")?.split(",")[0] || h.get("x-real-ip") || "local").trim().slice(0, 64),
      ua: (h.get("user-agent") || "").slice(0, 200),
    });
  } catch {
    // Ghi log lỗi không được làm hỏng luồng đăng nhập.
  }
}
