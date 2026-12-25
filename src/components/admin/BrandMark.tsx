/* eslint-disable @next/next/no-img-element -- ảnh Cloudinary đã tối ưu sẵn */
/** Ô thương hiệu của quản trị: dùng favicon đã tải lên, chưa có thì hiện chữ "QT". */
export function BrandMark({ src, size }: { src?: string; size: number }) {
  return (
    <span className={`flex shrink-0 items-center justify-center overflow-hidden rounded-xl text-sm font-extrabold ${src ? "bg-white p-1" : "bg-[#2563eb]"}`}
      style={{ width: size, height: size, color: "#fff" }}>
      {src ? <img src={src} alt="" className="h-full w-full object-contain" /> : "QT"}
    </span>
  );
}
