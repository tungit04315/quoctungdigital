// Hằng số dùng chung cho banner (cả client và server).

export const BANNER_POSITIONS = [
  { id: "slide", label: "Slideshow chính", size: "Width: 865 px - Height: 400 px", note: "Ảnh lớn ở đầu trang chủ, tự chuyển qua lại giữa các slide đang hiển thị." },
  { id: "side1", label: "Banner phải (trên)", size: "Width: 600 px - Height: 396 px", note: "Banner bên phải slideshow, ô trên. Chỉ hiển thị 1 ảnh: ảnh đang bật có số thứ tự nhỏ nhất." },
  { id: "side2", label: "Banner phải (dưới)", size: "Width: 600 px - Height: 396 px", note: "Banner bên phải slideshow, ô dưới. Chỉ hiển thị 1 ảnh: ảnh đang bật có số thứ tự nhỏ nhất." },
] as const;
export type BannerPosition = (typeof BANNER_POSITIONS)[number]["id"];
export const isBannerPosition = (v: string): v is BannerPosition => BANNER_POSITIONS.some((p) => p.id === v);
export const bannerPosition = (id: string) => BANNER_POSITIONS.find((p) => p.id === id) ?? BANNER_POSITIONS[0];
