"use client";

import { useCallback, useRef } from "react";

/**
 * Báo cho biểu mẫu (ConfigForm) biết "có thay đổi chưa lưu" khi người dùng thao tác bằng nút bấm
 * (thêm/xóa/đổi thứ tự) — những thao tác này không phát sinh sự kiện change của ô nhập.
 * Cách dùng: render `node` ở đâu đó bên trong <form>, gọi `ping()` sau mỗi thay đổi. Ô này không có `name` nên không được gửi lên server.
 */
export function useDirtyPing() {
  const ref = useRef<HTMLInputElement>(null);
  const ping = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    // Ghi giá trị bằng setter gốc của trình duyệt để React nhận ra thay đổi và phát sự kiện onChange lên <form>.
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(el, String(Math.random()));
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }, []);
  const node = <input ref={ref} type="text" tabIndex={-1} aria-hidden="true" className="sr-only" defaultValue="" />;
  return { ping, node };
}
