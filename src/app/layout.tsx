import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SITE } from "@/lib/config";
import { getContent } from "@/lib/cms/content";
import { Toaster } from "@/components/toast/Toaster";

// Nội dung lấy từ CMS (có lưu đệm) nên trang được render theo từng yêu cầu.
export const dynamic = "force-dynamic";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b1f3a",
};

const baseMetadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} – Dịch vụ marketing online`,
    template: `%s | ${SITE.name}`,
  },
  description: `${SITE.name} cung cấp dịch vụ marketing online. Hỗ trợ tư vấn ${SITE.phoneDisplay}.`,
  applicationName: SITE.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: SITE.name,
    title: `${SITE.name} – ${SITE.tagline}`,
    description: `Dịch vụ marketing online. Hotline ${SITE.phoneDisplay}.`,
    url: "/",
  },
  twitter: { card: "summary", title: SITE.name, description: SITE.tagline },
  robots: { index: true, follow: true },
};

// Tiêu đề, mô tả, favicon và mã Google Search Console lấy từ "Cấu hình chung".
export async function generateMetadata(): Promise<Metadata> {
  const { settings: c } = await getContent();
  const meta: Metadata = { ...baseMetadata };
  if (c.phone || c.phoneDisplay) {
    const phone = c.phoneDisplay || c.phone;
    meta.description = `${SITE.name} cung cấp dịch vụ marketing online. Hỗ trợ tư vấn ${phone}.`;
    meta.openGraph = { ...baseMetadata.openGraph, description: `Dịch vụ marketing online. Hotline ${phone}.` };
  }
  if (c.seoTitle) meta.title = { default: c.seoTitle, template: `%s | ${SITE.name}` };
  if (c.seoDesc) meta.description = c.seoDesc;
  if (c.seoTitle || c.seoDesc || c.ogImage) {
    meta.openGraph = {
      ...meta.openGraph,
      ...(c.seoTitle ? { title: c.seoTitle } : {}), ...(c.seoDesc ? { description: c.seoDesc } : {}), ...(c.ogImage ? { images: [c.ogImage] } : {}),
    };
  }
  // Chấp nhận cả thẻ meta đầy đủ lẫn riêng mã xác minh.
  const token = (c.gsc?.match(/content=["']([\w-]+)["']/)?.[1] ?? c.gsc ?? "").trim();
  if (/^[\w-]+$/.test(token)) meta.verification = { google: token };
  if (c.favicon) meta.icons = { icon: c.favicon, shortcut: c.favicon, apple: c.favicon };
  return meta;
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
