import { unstable_cache } from "next/cache";
import { db, firebaseEnabled } from "./firebase";
import { COLLECTIONS, type BlockConfig, type Content, type Row } from "./schema";

export const CMS_TAG = "cms";
const EMPTY: Content = { settings: {}, blocks: {}, lists: {} };

export async function listRows(slug: string): Promise<Row[]> {
  const snap = await db().collection(slug).get();
  const rows = snap.docs.map((d) => ({ ...d.data(), id: d.id }) as Row);
  // Bài viết: mới nhất trước; còn lại theo thứ tự.
  return rows.sort((a, b) => (slug === "posts" ? String(b.date).localeCompare(String(a.date)) : Number(a.sort) - Number(b.sort)));
}

async function readAll(): Promise<Content> {
  const slugs = Object.keys(COLLECTIONS);
  const [settings, blocks, flags, all] = await Promise.all([
    db().collection("config").doc("settings").get(),
    db().collection("blocks").get(),
    db().collection("config").doc("managed").get(),
    Promise.all(slugs.map(listRows)),
  ]);
  // Danh sách do CMS quản lý: đã có dữ liệu, hoặc từng được lưu/xoá trong trang quản trị.
  const lists = slugs.flatMap((k, i) => (flags.data()?.[k] || all[i].length ? [[k, all[i].filter((r) => r.active !== false)] as const] : []));
  return {
    settings: (settings.data() ?? {}) as Record<string, string>,
    // Firestore không lưu mảng lồng nhau nên phần sửa chữ được lưu dạng chuỗi JSON.
    blocks: Object.fromEntries(blocks.docs.map((d) => {
      const b = d.data() as { hidden?: boolean; order?: number; json?: string };
      return [d.id, { hidden: b.hidden, order: b.order, overrides: b.json ? JSON.parse(b.json) : [] } satisfies BlockConfig];
    })),
    lists: Object.fromEntries(lists),
  };
}

// Lưu đệm để tiết kiệm lượt đọc Firestore; trang quản trị làm mới ngay khi bấm lưu.
const cached = unstable_cache(readAll, ["cms-content"], { tags: [CMS_TAG], revalidate: 3600 });

export async function getContent(): Promise<Content> {
  if (!firebaseEnabled()) return EMPTY;
  try {
    return await cached();
  } catch (e) {
    console.error("Không đọc được nội dung từ Firestore:", e);
    return EMPTY;
  }
}
