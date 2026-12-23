import { getCompany } from "./settings";

export interface FirewallCfg {
  firewall: boolean; ip_allow: string; ip_deny: string; max_lockcount: number; max_connect: number; time_limit: number; time_wait: number; email_admin: string;
}
export function parseFirewall(text: string): { cfg?: FirewallCfg; error?: string } {
  let raw: unknown;
  try { raw = JSON.parse(text || "{}"); } catch { return { error: "Config Firewall không phải JSON hợp lệ." }; }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { error: "Config Firewall phải là một đối tượng JSON." };
  const r = raw as Record<string, unknown>;
  const num = (k: string, min: number, max: number) => {
    if (r[k] === undefined || r[k] === "") return 0;
    const n = Number(r[k]);
    if (!Number.isInteger(n) || n < min || n > max) throw new Error(`${k} phải là số nguyên từ ${min} đến ${max}.`);
    return n;
  };
  const list = (k: string) => {
    const v = String(r[k] ?? "").trim();
    for (const ip of v.split(",").map((x) => x.trim()).filter(Boolean)) if (!/^[0-9a-fA-F:.]{3,45}$/.test(ip)) throw new Error(`${k} chứa địa chỉ IP không hợp lệ: ${ip}`);
    return v;
  };
  try {
    return { cfg: {
      firewall: r.firewall === true, ip_allow: list("ip_allow"), ip_deny: list("ip_deny"),
      max_lockcount: num("max_lockcount", 0, 1000), max_connect: num("max_connect", 0, 100000), time_limit: num("time_limit", 0, 86400), time_wait: num("time_wait", 0, 86400 * 7),
      email_admin: String(r.email_admin ?? "").slice(0, 120),
    } };
  } catch (e) { return { error: (e as Error).message }; }
}

const hits = new Map<string, number[]>();
const locks = new Map<string, { until: number; count: number }>();
let cache: { at: number; cfg: FirewallCfg | null } = { at: 0, cfg: null };
function activeCfg(): FirewallCfg | null {
  if (Date.now() - cache.at > 10_000) {
    const p = parseFirewall(getCompany().firewall);
    cache = { at: Date.now(), cfg: p.cfg?.firewall ? p.cfg : null };
  }
  return cache.cfg;
}
export const resetFirewallCache = () => { cache = { at: 0, cfg: null }; };

/** true = cho phép truy cập. Chỉ áp dụng cho website bán hàng; khu quản trị không bị chặn để tránh tự khóa. */
export function firewallAllows(ip: string): boolean {
  const cfg = activeCfg();
  if (!cfg) return true;
  const inList = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean).includes(ip);
  if (inList(cfg.ip_allow)) return true;
  if (inList(cfg.ip_deny)) return false;
  if (cfg.max_connect > 0 && cfg.time_limit > 0) {
    const now = Date.now();
    const lock = locks.get(ip);
    if (lock && lock.until > now) return false;
    const arr = (hits.get(ip) ?? []).filter((t) => now - t < cfg.time_limit * 1000);
    arr.push(now); hits.set(ip, arr);
    if (arr.length > cfg.max_connect) {
      const count = (lock?.count ?? 0) + 1;
      const permanent = cfg.max_lockcount > 0 && count >= cfg.max_lockcount;
      locks.set(ip, { until: permanent ? Number.MAX_SAFE_INTEGER : now + Math.max(cfg.time_wait, 1) * 1000, count });
      hits.delete(ip);
      return false;
    }
    if (hits.size > 5000) hits.clear();
  }
  return true;
}
