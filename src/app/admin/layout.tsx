import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Quản trị", template: "%s | Quản trị Quốc Tùng Digital" },
  robots: { index: false, follow: false },
};

// Áp dụng giao diện sáng/tối đã lưu trước khi vẽ để không bị nháy màu (chỉ ảnh hưởng vùng .adm).
const THEME_INIT = `try{var t=localStorage.getItem('adm-theme');if(t!=='light'&&t!=='dark')t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.setAttribute('data-adm-theme',t)}catch(e){}`;

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
      {children}
    </>
  );
}
