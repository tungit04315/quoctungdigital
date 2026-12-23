/** Kho thông báo popup (toast) dùng chung cho toàn bộ ứng dụng phía client. Gọi `toast.success("…")` ở bất kỳ đâu trong mã client. */
export type ToastKind = "success" | "error" | "info" | "warning";
export interface ToastItem { id: number; kind: ToastKind; text: string; ttl: number; href?: string; hrefLabel?: string }
export interface ToastOptions { ttl?: number; href?: string; hrefLabel?: string }

const TTL: Record<ToastKind, number> = { success: 4000, info: 4500, warning: 6500, error: 8000 };
const MAX_VISIBLE = 4;
const EMPTY: ToastItem[] = [];

let items: ToastItem[] = EMPTY;
let seq = 0;
const subs = new Set<() => void>();
const emit = () => { for (const f of subs) f(); };

function push(kind: ToastKind, text: string, o: ToastOptions = {}): number {
  const t = text.trim().slice(0, 240);
  if (!t) return 0;
  const item: ToastItem = { id: ++seq, kind, text: t, ttl: o.ttl ?? TTL[kind], href: o.href, hrefLabel: o.hrefLabel };
  const dup = items.findIndex((i) => i.kind === kind && i.text === t);
  // Cùng một thông báo đang hiện: thay bằng bản mới (tính lại thời gian) thay vì xếp chồng nhiều bản giống nhau.
  items = dup >= 0 ? items.map((x, i) => (i === dup ? item : x)) : [...items, item].slice(-MAX_VISIBLE);
  emit();
  return item.id;
}

export const toast = {
  success: (text: string, o?: ToastOptions) => push("success", text, o),
  error: (text: string, o?: ToastOptions) => push("error", text, o),
  info: (text: string, o?: ToastOptions) => push("info", text, o),
  warning: (text: string, o?: ToastOptions) => push("warning", text, o),
  dismiss(id: number) {
    if (!items.some((i) => i.id === id)) return;
    items = items.filter((i) => i.id !== id);
    if (!items.length) items = EMPTY;
    emit();
  },
};

export const subscribe = (cb: () => void) => { subs.add(cb); return () => { subs.delete(cb); }; };
export const getSnapshot = () => items;
export const getServerSnapshot = () => EMPTY;
