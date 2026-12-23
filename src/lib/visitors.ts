import { getDb } from "./db";

const BOT_RE = /bot|crawl|spider|slurp|headless|lighthouse|preview|monitor|curl|wget|python|axios|node-fetch/i;
export const isBot = (ua: string) => !ua || BOT_RE.test(ua);

export function parseUa(ua: string): { browser: string; device: string } {
  const device = /iPad|Tablet|PlayBook|Silk|(Android(?!.*Mobile))/i.test(ua) ? "Tablet" : /Mobi|iPhone|Android/i.test(ua) ? "Mobile" : "Desktop";
  const browser = /coc_coc_browser/i.test(ua) ? "Cốc Cốc" : /Edg\/|Edge\//.test(ua) ? "Microsoft Edge" : /OPR\/|Opera/i.test(ua) ? (/Opera Mini/i.test(ua) ? "Opera Mini" : "Opera")
    : /Vivaldi/i.test(ua) ? "Vivaldi" : /UCBrowser/i.test(ua) ? "UCBrowser" : /SamsungBrowser/i.test(ua) ? "Samsung Internet"
    : /Firefox|FxiOS/i.test(ua) ? "Mozilla Firefox" : /Chrome|CriOS/i.test(ua) ? "Google Chrome" : /Safari/i.test(ua) ? "Safari" : "Khác";
  return { browser, device };
}

export function recordView(vid: string, ip: string, path: string, ua: string): void {
  const { browser, device } = parseUa(ua);
  const db = getDb();
  db.prepare("INSERT INTO page_views (vid, ip, path, browser, device) VALUES (?, ?, ?, ?, ?)").run(vid, ip.slice(0, 64), path.slice(0, 200), browser, device);
  if (Math.random() < 0.01) db.prepare("DELETE FROM page_views WHERE ts < datetime('now', '-120 days')").run(); // giữ dữ liệu 120 ngày
}

export interface VisitStats {
  online: number; today: number; week: number; month: number; monthLabel: string;
  daily: number[]; browsers: { name: string; pct: number }[]; devices: { name: string; pct: number }[]; topIps: { ip: string; n: number }[];
}
/** Thống kê theo giờ Việt Nam (UTC+7). year/month: tháng cần xem biểu đồ. */
export function getVisitStats(year: number, month: number): VisitStats {
  const db = getDb();
  const one = (sql: string, ...a: unknown[]) => (db.prepare(sql).get(...a) as { n: number }).n;
  const local = "date(ts, '+7 hours')";
  const nowLocal = "date('now', '+7 hours')";
  const ym = `${year}-${String(month).padStart(2, "0")}`;
  const daysInMonth = new Date(year, month, 0).getDate();
  const rows = db.prepare(`SELECT CAST(strftime('%d', ${local}) AS INTEGER) AS d, COUNT(*) AS n FROM page_views WHERE strftime('%Y-%m', ${local}) = ? GROUP BY d`).all(ym) as { d: number; n: number }[];
  const daily = Array.from({ length: daysInMonth }, (_, i) => rows.find((r) => r.d === i + 1)?.n ?? 0);
  const monthTotal = daily.reduce((a, b) => a + b, 0);
  const share = (col: string) => {
    const r = db.prepare(`SELECT ${col} AS name, COUNT(*) AS n FROM page_views WHERE strftime('%Y-%m', ${local}) = ? GROUP BY ${col} ORDER BY n DESC`).all(ym) as { name: string; n: number }[];
    return r.map((x) => ({ name: x.name || "Khác", pct: monthTotal ? Math.round((x.n / monthTotal) * 10000) / 100 : 0 }));
  };
  return {
    online: one("SELECT COUNT(DISTINCT vid) AS n FROM page_views WHERE ts >= datetime('now', '-5 minutes')"),
    today: one(`SELECT COUNT(*) AS n FROM page_views WHERE ${local} = ${nowLocal}`),
    week: one(`SELECT COUNT(*) AS n FROM page_views WHERE ${local} >= date('now', '+7 hours', '-6 days')`),
    month: monthTotal, monthLabel: `${String(month).padStart(2, "0")}/${year}`,
    daily, browsers: share("browser"), devices: share("device"),
    topIps: db.prepare(`SELECT ip, COUNT(*) AS n FROM page_views WHERE strftime('%Y-%m', ${local}) = ? AND ip != '' GROUP BY ip ORDER BY n DESC LIMIT 5`).all(ym) as { ip: string; n: number }[],
  };
}

/** Năm/tháng hiện tại theo giờ Việt Nam. */
export function vnYearMonth(): { year: number; month: number } {
  const d = new Date(Date.now() + 7 * 3600_000);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1 };
}
