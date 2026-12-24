import { createHash } from "node:crypto";

const MAX = 4 * 1024 * 1024; // Vercel giới hạn dung lượng mỗi lần gửi khoảng 4,5 MB.

const creds = () => {
  const { CLOUDINARY_CLOUD_NAME: cloud, CLOUDINARY_API_KEY: key, CLOUDINARY_API_SECRET: secret } = process.env;
  if (!cloud || !key || !secret) throw new Error("Chưa cấu hình Cloudinary trong biến môi trường.");
  return { cloud, key, secret };
};

/** Chữ ký Cloudinary: sha1 của các tham số xếp theo tên, nối thêm API secret. */
function signed(params: Record<string, string>): FormData {
  const { key, secret } = creds();
  const all: Record<string, string> = { ...params, timestamp: String(Math.floor(Date.now() / 1000)) };
  const base = Object.keys(all).sort().map((k) => `${k}=${all[k]}`).join("&");
  const fd = new FormData();
  for (const [k, v] of Object.entries(all)) fd.set(k, v);
  fd.set("api_key", key);
  fd.set("signature", createHash("sha1").update(base + secret).digest("hex"));
  return fd;
}

export async function uploadImage(file: File): Promise<{ url: string; publicId: string }> {
  if (!/^image\/(jpeg|png|webp|gif|avif)$/.test(file.type)) throw new Error("Chỉ nhận ảnh JPG, PNG, WebP, GIF hoặc AVIF.");
  if (file.size > MAX) throw new Error("Ảnh tối đa 4 MB.");
  const fd = signed({ folder: "quoctungdigital" });
  fd.set("file", file);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${creds().cloud}/image/upload`, { method: "POST", body: fd });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.secure_url) throw new Error(`Tải ảnh thất bại: ${json?.error?.message ?? res.status}`);
  // f_auto,q_auto: Cloudinary tự nén và chọn định dạng nhẹ, tiết kiệm băng thông gói miễn phí.
  return { url: json.secure_url.replace("/upload/", "/upload/f_auto,q_auto,c_limit,w_1200/"), publicId: json.public_id };
}

export async function deleteImage(publicId: string): Promise<void> {
  if (!publicId) return;
  try {
    await fetch(`https://api.cloudinary.com/v1_1/${creds().cloud}/image/destroy`, { method: "POST", body: signed({ public_id: publicId }) });
  } catch (e) {
    console.warn("Không xoá được ảnh trên Cloudinary:", e);
  }
}
