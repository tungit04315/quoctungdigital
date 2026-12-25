"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Cảnh báo khi người dùng đóng tab/tải lại trang lúc biểu mẫu còn thay đổi chưa lưu.
 * - Gắn `onChange={markDirty}` vào <form>.
 * - Truyền kết quả của server action (state từ useKeepForm): mỗi kết quả `ok: true` mới sẽ xóa trạng thái "chưa lưu".
 */
export function useUnsavedGuard(result?: { ok?: boolean }) {
  const [dirty, setDirty] = useState(false);
  const [seen, setSeen] = useState(result);
  // Điều chỉnh state trong lúc render khi có kết quả mới (mẫu khuyến nghị thay cho setState trong effect).
  if (result !== seen) { setSeen(result); if (result?.ok) setDirty(false); }
  const markDirty = useCallback(() => setDirty(true), []);
  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", h);
    return () => window.removeEventListener("beforeunload", h);
  }, [dirty]);
  const reset = useCallback(() => setDirty(false), []);
  return { dirty, markDirty, reset };
}
