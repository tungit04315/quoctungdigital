"use client";

import { createContext, useCallback, useContext, useMemo, useSyncExternalStore } from "react";
import { toast } from "./toast/toast-store";

export interface CartItem { variantId: number; qty: number }

interface CartCtx {
  items: CartItem[];
  count: number;
  /** false khi đang render phía máy chủ / trước khi hydrate xong (chưa đọc được giỏ hàng thật). */
  ready: boolean;
  add: (variantId: number, qty?: number) => void;
  setQty: (variantId: number, qty: number) => void;
  remove: (variantId: number, opts?: { silent?: boolean }) => void;
  clear: () => void;
}

const KEY = "tm_cart_v1";
const MAX_QTY = 10;
const MAX_LINES = 30;
const EMPTY: CartItem[] = [];
const Ctx = createContext<CartCtx | null>(null);

/* ---------- Kho giỏ hàng nhỏ dùng localStorage (nguồn dữ liệu bên ngoài React) ---------- */

let current: CartItem[] | null = null;
const listeners = new Set<() => void>();

function sanitize(value: unknown): CartItem[] {
  if (!Array.isArray(value)) return EMPTY;
  const out: CartItem[] = [];
  for (const i of value as Partial<CartItem>[]) {
    if (Number.isInteger(i?.variantId) && Number.isInteger(i?.qty) && (i.qty as number) > 0) {
      out.push({ variantId: i.variantId as number, qty: Math.min(MAX_QTY, i.qty as number) });
    }
    if (out.length >= MAX_LINES) break;
  }
  return out.length ? out : EMPTY;
}

function parse(raw: string | null): CartItem[] {
  if (!raw) return EMPTY;
  try { return sanitize(JSON.parse(raw)); } catch { return EMPTY; }
}

function load(): CartItem[] {
  try { return parse(localStorage.getItem(KEY)); } catch { return EMPTY; }
}

function getSnapshot(): CartItem[] {
  if (current === null) current = load();
  return current;
}

function getServerSnapshot(): CartItem[] {
  return EMPTY;
}

function emit() {
  for (const l of listeners) l();
}

function write(next: CartItem[]) {
  current = next.length ? next : EMPTY;
  try { localStorage.setItem(KEY, JSON.stringify(current)); } catch { /* trình duyệt chặn lưu trữ: vẫn giữ giỏ trong bộ nhớ */ }
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  // Đồng bộ giữa các tab trình duyệt.
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY || e.key === null) {
      current = parse(e.newValue);
      emit();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const subscribeNever = () => () => {};

/* ---------- Provider ---------- */

export function CartProvider({ children }: { children: React.ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  // false ở lần render của máy chủ và lần hydrate đầu tiên, true ngay sau đó.
  const ready = useSyncExternalStore(subscribeNever, () => true, () => false);

  const add = useCallback((variantId: number, qty = 1) => {
    const prev = getSnapshot();
    const found = prev.find((i) => i.variantId === variantId);
    const atMax = !!found && found.qty >= MAX_QTY;
    const noRoom = !found && prev.length >= MAX_LINES;
    write(
      found
        ? prev.map((i) => (i.variantId === variantId ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i))
        : [...prev, { variantId, qty: Math.min(MAX_QTY, qty) }].slice(0, MAX_LINES),
    );
    if (noRoom) toast.warning(`Giỏ hàng chỉ chứa tối đa ${MAX_LINES} sản phẩm khác nhau.`);
    else if (atMax) toast.warning(`Mỗi sản phẩm mua tối đa ${MAX_QTY} chiếc trong một đơn.`);
    else toast.success("Đã thêm sản phẩm vào giỏ hàng.", { href: "/gio-hang", hrefLabel: "Xem giỏ hàng" });
  }, []);

  const setQty = useCallback((variantId: number, qty: number) => {
    write(getSnapshot().map((i) => (i.variantId === variantId ? { ...i, qty: Math.max(1, Math.min(MAX_QTY, qty)) } : i)));
  }, []);

  const remove = useCallback((variantId: number, opts?: { silent?: boolean }) => {
    write(getSnapshot().filter((i) => i.variantId !== variantId));
    if (!opts?.silent) toast.info("Đã xóa sản phẩm khỏi giỏ hàng.");
  }, []);

  const clear = useCallback(() => write(EMPTY), []);

  const value = useMemo<CartCtx>(
    () => ({ items, count: items.reduce((s, i) => s + i.qty, 0), ready, add, setQty, remove, clear }),
    [items, ready, add, setQty, remove, clear],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart(): CartCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart phải dùng bên trong CartProvider");
  return c;
}
