"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";

export function QuickAdd({ variantId, name }: { variantId: number; name: string }) {
  const { add } = useCart();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="btn btn-dark !min-h-10 !py-1.5 text-sm"
      aria-label={`Thêm ${name} vào giỏ`}
      onClick={() => { add(variantId, 1); setDone(true); setTimeout(() => setDone(false), 1800); }}
    >
      {done ? "✓ Đã thêm" : "Thêm vào giỏ"}
    </button>
  );
}
