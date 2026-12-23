import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Dữ liệu cửa hàng (giá, tồn kho, khuyến mãi) thay đổi liên tục và nằm trong SQLite,
  // nên dùng mô hình render theo yêu cầu thay vì Cache Components.
  cacheComponents: false,
  partialPrefetching: false,
  serverExternalPackages: ["better-sqlite3"],
  // Cho phép tải lên tối đa vài ảnh sản phẩm (mỗi ảnh ≤ 5MB) trong một lần lưu.
  experimental: { serverActions: { bodySizeLimit: "16mb" } },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  poweredByHeader: false,
  compress: true,
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
