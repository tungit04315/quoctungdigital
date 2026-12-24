import { unstable_cache } from "next/cache";
import { db, firebaseEnabled } from "./firebase";
import { DEFAULT_SERVICES } from "./default-services";

export interface Service { id: string; title: string; desc: string; image: string; imagePublicId: string; sort: number; active: boolean }

export const SERVICES_TAG = "services";

/** Đọc thẳng Firestore (dùng cho trang quản trị). */
export async function listServices(): Promise<Service[]> {
  const snap = await db().collection("services").orderBy("sort").get();
  return snap.docs.map((d) => ({ ...(d.data() as Omit<Service, "id">), id: d.id }));
}

// Lưu đệm để không tốn lượt đọc Firestore mỗi lần có khách vào; làm mới khi quản trị bấm lưu.
const cached = unstable_cache(listServices, ["services"], { tags: [SERVICES_TAG], revalidate: 3600 });

/** Dịch vụ hiển thị trên trang chủ. Chưa cấu hình hoặc Firestore lỗi thì dùng nội dung mẫu. */
export async function publicServices(): Promise<Pick<Service, "title" | "desc" | "image">[]> {
  if (!firebaseEnabled()) return DEFAULT_SERVICES;
  try {
    return (await cached()).filter((s) => s.active);
  } catch (e) {
    console.error("Không đọc được dịch vụ từ Firestore:", e);
    return DEFAULT_SERVICES;
  }
}
