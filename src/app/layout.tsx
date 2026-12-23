import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE } from "@/lib/config";
import { getBranding, getCompany, gscToken } from "@/lib/settings";
import { Toaster } from "@/components/toast/Toaster";

// Dữ liệu cửa hàng (giá, tồn kho, đăng nhập) luôn được render mới theo từng yêu cầu.
export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b1f3a",
};

const baseMetadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} – Điện thoại, laptop, phụ kiện chính hãng`,
    template: `%s | ${SITE.name}`,
  },
  description: `${SITE.name} (${SITE.legalName}) bán điện thoại, máy tính bảng, laptop, đồng hồ thông minh và phụ kiện chính hãng tại TP. Hồ Chí Minh. Giá cập nhật, bảo hành rõ ràng, hỗ trợ tư vấn ${SITE.phoneDisplay}.`,
  applicationName: SITE.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: SITE.name,
    title: `${SITE.name} – ${SITE.tagline}`,
    description: `Điện thoại, laptop, phụ kiện chính hãng tại TP. Hồ Chí Minh. Hotline ${SITE.phoneDisplay}.`,
    url: "/",
  },
  twitter: { card: "summary", title: SITE.name, description: SITE.tagline },
  robots: { index: true, follow: true },
};

// Mã xác minh Google Search Console và favicon lấy từ trang quản trị (Cấu hình chung, Logo & Favicon).
const ICON_TYPE: Record<string, string> = { png: "image/png", jpg: "image/jpeg", webp: "image/webp", gif: "image/gif", avif: "image/avif" };

export function generateMetadata(): Metadata {
  const token = gscToken(getCompany().searchConsole);
  const { favicon } = getBranding();
  const meta: Metadata = token ? { ...baseMetadata, verification: { google: token } } : { ...baseMetadata };
  if (favicon) {
    const type = ICON_TYPE[favicon.split(".").pop() ?? ""];
    meta.icons = { icon: [{ url: favicon, ...(type ? { type } : {}) }], shortcut: favicon, apple: favicon };
  }
  return meta;
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        {/* Font Awesome (bản miễn phí) cho biểu tượng nút mạng xã hội do quản trị dán mã. Có thể tự host để không phụ thuộc CDN. */}
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.7.2/css/all.min.css" crossOrigin="anonymous" referrerPolicy="no-referrer" />
      </head>
      <body className="flex min-h-screen flex-col">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
