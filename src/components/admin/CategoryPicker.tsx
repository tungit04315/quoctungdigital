"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import type { Category } from "@/lib/queries";

/**
 * Chọn danh mục sản phẩm: CHỈ liệt kê danh mục cấp thấp nhất (danh mục không còn danh mục con),
 * gom nhóm theo đường dẫn cha, có ô tìm kiếm (không phân biệt dấu) và điều khiển bằng bàn phím.
 * Giá trị gửi lên server vẫn là `category_id` như trước, nên không đổi cách lưu dữ liệu.
 */

interface Item { id: number; name: string; group: string; full: string; hidden: boolean; legacy: boolean }

const fold = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();

/** Duyệt cây theo thứ tự hiển thị (cấp 1 → 2 → 3), trả về danh mục lá kèm đường dẫn cha. */
function buildItems(all: Category[], selectedId: number | null): Item[] {
  const children = new Map<number | null, Category[]>();
  for (const c of all) {
    const k = c.parent_id ?? null;
    (children.get(k) ?? children.set(k, []).get(k)!).push(c);
  }
  const out: Item[] = [];
  const walk = (parent: number | null, trail: string[], depth: number) => {
    for (const c of children.get(parent) ?? []) {
      const kids = children.get(c.id) ?? [];
      if (kids.length === 0 || depth >= 3) {
        out.push({
          id: c.id, name: c.name, group: trail.length ? trail.join(" › ") : "Danh mục cấp 1 (chưa có danh mục con)",
          full: [...trail, c.name].join(" › "), hidden: !c.active, legacy: false,
        });
      } else {
        walk(c.id, [...trail, c.name], depth + 1);
      }
    }
  };
  walk(null, [], 1);

  // Sản phẩm cũ có thể đang gắn vào danh mục cha: vẫn hiển thị để biểu mẫu hợp lệ, kèm nhắc chuyển xuống cấp thấp nhất.
  if (selectedId != null && !out.some((i) => i.id === selectedId)) {
    const byId = new Map(all.map((c) => [c.id, c]));
    const cur = byId.get(selectedId);
    if (cur) {
      const path: string[] = [];
      for (let c: Category | undefined = cur; c && path.length < 10; c = c.parent_id != null ? byId.get(c.parent_id) : undefined) path.unshift(c.name);
      out.unshift({ id: cur.id, name: cur.name, group: "Đang gán vào danh mục cha", full: path.join(" › "), hidden: !cur.active, legacy: true });
    }
  }
  return out;
}

export function CategoryPicker({
  id, categories, defaultValue, onPick,
}: { id: string; categories: Category[]; defaultValue?: number | null; onPick?: () => void }) {
  const [value, setValue] = useState<number | null>(defaultValue ?? null);
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const listId = useId();

  const items = useMemo(() => buildItems(categories, defaultValue ?? null), [categories, defaultValue]);
  const filtered = useMemo(() => {
    const k = fold(q.trim());
    return k ? items.filter((i) => fold(i.full).includes(k)) : items;
  }, [items, q]);
  const selected = items.find((i) => i.id === value) ?? null;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const openList = () => {
    setQ("");
    setActive(Math.max(0, items.findIndex((i) => i.id === value)));
    setOpen(true);
    requestAnimationFrame(() => searchRef.current?.focus());
  };
  const pick = (it: Item) => {
    if (it.id !== value) { setValue(it.id); onPick?.(); }
    setOpen(false);
    (root.current?.querySelector("button[aria-haspopup]") as HTMLButtonElement | null)?.focus();
  };

  // Gom nhóm theo đường dẫn cha, giữ thứ tự cây.
  const groups: { name: string; rows: { it: Item; index: number }[] }[] = [];
  filtered.forEach((it, index) => {
    let g = groups[groups.length - 1];
    if (!g || g.name !== it.group) { g = { name: it.group, rows: [] }; groups.push(g); }
    g.rows.push({ it, index });
  });

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); return; }
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(filtered.length - 1, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Enter") { e.preventDefault(); const it = filtered[active]; if (it) pick(it); }
  };

  useEffect(() => {
    if (!open) return;
    document.getElementById(`${listId}-${active}`)?.scrollIntoView({ block: "nearest" });
  }, [active, open, listId]);

  if (items.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-line p-3 text-sm text-muted">
        Chưa có danh mục nào. <Link href="/admin/danh-muc/cap-1" className="font-semibold underline">Tạo danh mục</Link> trước khi thêm sản phẩm.
      </p>
    );
  }

  return (
    <div ref={root} className="relative">
      {/* Giá trị thực sự gửi lên server; required để trình duyệt nhắc khi chưa chọn. */}
      <input type="text" name="category_id" value={value ?? ""} onChange={() => {}} required tabIndex={-1} aria-hidden="true" className="sr-only" />

      <button
        type="button" id={id} className="input flex w-full items-center justify-between gap-2 text-left"
        aria-haspopup="listbox" aria-expanded={open} aria-controls={listId}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={(e) => { if (!open && (e.key === "ArrowDown" || e.key === "ArrowUp")) { e.preventDefault(); openList(); } }}
      >
        <span className="min-w-0">
          {selected ? (
            <>
              <span className="block truncate font-semibold">{selected.name}{selected.hidden ? " (đang ẩn)" : ""}</span>
              <span className="block truncate text-xs text-muted">{selected.full}</span>
            </>
          ) : <span className="text-muted">Chọn danh mục cấp thấp nhất…</span>}
        </span>
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="shrink-0"><path d="m5 8 5 5 5-5" /></svg>
      </button>

      {selected?.legacy && (
        <p className="mt-1 text-xs font-medium text-danger">Sản phẩm đang gắn vào danh mục cha. Hãy chọn danh mục cấp thấp nhất để hiển thị đúng trong menu.</p>
      )}

      {open && (
        <div className="absolute left-0 right-0 z-30 mt-1 overflow-hidden rounded-xl border border-line bg-white shadow-xl" onKeyDown={onKey}>
          <div className="border-b border-line p-2">
            <input
              ref={searchRef} type="search" value={q} onChange={(e) => { e.stopPropagation(); setQ(e.target.value); setActive(0); }}
              placeholder="Gõ để tìm, ví dụ: iphone 18" className="input w-full" autoComplete="off"
              role="combobox" aria-expanded="true" aria-controls={listId} aria-activedescendant={filtered[active] ? `${listId}-${active}` : undefined}
            />
          </div>
          <ul id={listId} role="listbox" className="max-h-72 overflow-auto py-1">
            {groups.length === 0 && <li className="px-3 py-4 text-center text-sm text-muted">Không có danh mục khớp “{q}”.</li>}
            {groups.map((g) => (
              <li key={g.name} role="presentation">
                <div className="px-3 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wide text-muted">{g.name}</div>
                <ul role="presentation">
                  {g.rows.map(({ it, index }) => (
                    <li
                      key={it.id} id={`${listId}-${index}`} role="option" aria-selected={it.id === value}
                      onMouseEnter={() => setActive(index)} onMouseDown={(e) => e.preventDefault()} onClick={() => pick(it)}
                      className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm ${index === active ? "bg-surface" : ""} ${it.id === value ? "font-bold" : ""}`}
                    >
                      <span className="truncate">{it.name}{it.hidden ? " (đang ẩn)" : ""}{it.legacy ? " (cấp cha)" : ""}</span>
                      {it.id === value && <span aria-hidden="true">✓</span>}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
