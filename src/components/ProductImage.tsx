/* eslint-disable @next/next/no-img-element */
import type { Product } from "@/lib/queries";

const TINTS = [
  ["#e8f0ff", "#c7d9ff"],
  ["#fff1e8", "#ffd9c2"],
  ["#eaf7f0", "#c9ecd8"],
  ["#f3ecff", "#dccbff"],
  ["#eef2f6", "#d5dce6"],
];

function tintFor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  return TINTS[h % TINTS.length];
}

function Device({ kind }: { kind: string }) {
  const body = "#1b2433";
  const screen = "#2c3e5c";
  switch (kind) {
    case "tablet":
      return (<g><rect x="55" y="40" width="110" height="140" rx="12" fill={body} /><rect x="62" y="48" width="96" height="124" rx="6" fill={screen} /><circle cx="110" cy="42" r="1.6" fill="#7b8aa5" /></g>);
    case "laptop":
      return (<g><rect x="45" y="55" width="130" height="85" rx="6" fill={body} /><rect x="51" y="61" width="118" height="73" rx="2" fill={screen} /><path d="M30 144h160l-8 14H38z" fill="#9aa6b8" /></g>);
    case "watch":
      return (<g><rect x="90" y="22" width="40" height="30" rx="6" fill="#9aa6b8" /><rect x="90" y="168" width="40" height="30" rx="6" fill="#9aa6b8" /><rect x="72" y="52" width="76" height="116" rx="22" fill={body} /><rect x="79" y="60" width="62" height="100" rx="16" fill={screen} /><rect x="148" y="95" width="4" height="22" rx="2" fill="#7b8aa5" /></g>);
    case "audio":
      return (<g><rect x="60" y="95" width="100" height="70" rx="24" fill="#eef1f6" stroke="#c4ccd9" strokeWidth="2" /><path d="M110 95v-5" stroke="#c4ccd9" strokeWidth="2" /><ellipse cx="85" cy="70" rx="14" ry="22" fill="#fff" stroke="#c4ccd9" strokeWidth="2" /><ellipse cx="135" cy="70" rx="14" ry="22" fill="#fff" stroke="#c4ccd9" strokeWidth="2" /></g>);
    case "accessory":
      return (<g><rect x="75" y="60" width="70" height="90" rx="14" fill="#f4f6fa" stroke="#c4ccd9" strokeWidth="2" /><rect x="97" y="42" width="8" height="18" rx="2" fill="#9aa6b8" /><rect x="115" y="42" width="8" height="18" rx="2" fill="#9aa6b8" /><circle cx="110" cy="105" r="14" fill="none" stroke="#ff5a1f" strokeWidth="4" /></g>);
    default:
      return (<g><rect x="72" y="25" width="76" height="170" rx="14" fill={body} /><rect x="77" y="31" width="66" height="158" rx="9" fill={screen} /><rect x="100" y="34" width="20" height="5" rx="2.5" fill={body} /></g>);
  }
}

export function ProductImage({ product, size = 220, priority = false }: { product: Pick<Product, "name" | "images" | "category_kind">; size?: number; priority?: boolean }) {
  const src = product.images[0];
  const [a, b] = tintFor(product.name);
  if (src) {
    return (
      <img
        src={src}
        alt={product.name}
        width={size}
        height={size}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        className="h-full w-full object-contain"
      />
    );
  }
  const id = `g${product.name.length}${product.category_kind}`;
  return (
    <svg viewBox="0 0 220 220" role="img" aria-label={`Minh họa ${product.name}`} className="h-full w-full">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="220" height="220" rx="24" fill={`url(#${id})`} />
      <Device kind={product.category_kind} />
    </svg>
  );
}
