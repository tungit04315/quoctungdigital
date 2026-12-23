"use client";

import { createContext, useContext, useEffect } from "react";

/** Cho phép một trang đặt tên hiển thị cho mục cuối của breadcrumb (ví dụ tên sản phẩm thay vì "Mã 20"). */
export const CrumbContext = createContext<(label: string | null) => void>(() => {});

export function CrumbLabel({ label }: { label: string }) {
  const set = useContext(CrumbContext);
  useEffect(() => { set(label); return () => set(null); }, [label, set]);
  return null;
}
