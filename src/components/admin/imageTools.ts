/** Công cụ xử lý ảnh phía trình duyệt: thu nhỏ ảnh lớn trước khi tải lên và cắt ảnh vuông. */

export const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/avif,image/gif";
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export function loadImage(src: string, crossOrigin = false): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (crossOrigin) img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Không đọc được ảnh."));
    img.src = src;
  });
}

function canvasToFile(canvas: HTMLCanvasElement, name: string, type: string, quality: number): Promise<File> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((b) => {
      if (!b) return reject(new Error("Không xuất được ảnh."));
      const ext = b.type === "image/png" ? "png" : b.type === "image/webp" ? "webp" : "jpg";
      resolve(new File([b], name.replace(/\.[^.]+$/, "") + "." + ext, { type: b.type }));
    }, type, quality);
  });
}

/**
 * Thu nhỏ ảnh nếu cạnh dài > max px hoặc dung lượng > 1,5MB để tải lên nhanh và không vượt giới hạn.
 * Giữ nguyên GIF (có thể là ảnh động) và ảnh đã nhỏ. Lỗi giải mã thì trả lại tệp gốc.
 */
export async function shrinkImage(file: File, max = 1600): Promise<File> {
  if (file.type === "image/gif" || file.type === "image/avif") return file;
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const longest = Math.max(img.naturalWidth, img.naturalHeight);
    if (longest <= max && file.size <= 1.5 * 1024 * 1024) return file;
    const scale = Math.min(1, max / longest);
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * scale);
    c.height = Math.round(img.naturalHeight * scale);
    c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
    const out = await canvasToFile(c, file.name, file.type === "image/png" ? "image/png" : "image/webp", 0.88);
    return out.size < file.size ? out : file;
  } catch { return file; } finally { URL.revokeObjectURL(url); }
}

/** Cắt vùng vuông (theo tọa độ trong ảnh gốc) và xuất ra ảnh size × size. */
export async function cropSquare(img: HTMLImageElement, sx: number, sy: number, side: number, size = 800): Promise<File> {
  const c = document.createElement("canvas");
  c.width = size; c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
  return canvasToFile(c, "anh-dai-dien", "image/webp", 0.9);
}

export const validImageFile = (f: File) => /^image\/(jpeg|png|webp|gif|avif)$/.test(f.type);
