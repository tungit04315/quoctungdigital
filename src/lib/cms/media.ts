// Kho ảnh: tệp nằm trên Cloudinary, danh mục lưu trong Firestore.
import { createHash } from "node:crypto";
import { deleteImage, uploadImage } from "./cloudinary";
import { db } from "./firebase";
import { COLLECTIONS } from "./schema";

const PAGE_SIZE = 60;
const FOLDER_RE = /^[\p{L}\p{N}][\p{L}\p{N} _.-]{0,39}$/u;
const keyOf = (publicId: string) => createHash("sha1").update(publicId).digest("hex").slice(0, 24);

interface Media { url: string; publicId: string; originalName: string; folder: string; size: number; createdAt: string }

/** Tải ảnh lên và ghi vào kho. */
export async function saveImage(file: File, folder = "") {
  const up = await uploadImage(file);
  const name = keyOf(up.publicId);
  await db().collection("media").doc(name).set({
    ...up, originalName: file.name.slice(0, 120), folder, size: file.size, createdAt: new Date().toISOString(),
  } satisfies Media);
  return { ...up, name };
}

/** Ảnh còn được nhắc tới ở đâu (bản ghi, cấu hình, khối trang chủ) hay không. */
export async function findUsages(url: string, publicId: string): Promise<string[]> {
  const places = [...Object.keys(COLLECTIONS), "blocks", "config"];
  const snaps = await Promise.all(places.map((p) => db().collection(p).get()));
  return snaps.flatMap((s, i) => (s.docs.some((d) => {
    const data = JSON.stringify(d.data());
    return data.includes(url) || data.includes(`"${publicId}"`);
  }) ? [places[i]] : []));
}

/** Gọi sau khi đã gỡ ảnh khỏi một chỗ: chỉ xoá tệp khi không còn nơi nào dùng. */
export async function releaseImage(publicId: string, url = ""): Promise<void> {
  if (!publicId) return;
  try {
    if ((await findUsages(url || publicId, publicId)).length) return;
    await deleteImage(publicId);
    await db().collection("media").doc(keyOf(publicId)).delete();
  } catch (e) {
    console.warn("Không dọn được ảnh cũ:", e);
  }
}

export async function listMedia({ folder = "", q = "", page = 1 }) {
  const [snap, fsnap] = await Promise.all([db().collection("media").get(), db().collection("mediaFolders").get()]);
  const all = snap.docs.map((d) => ({ ...(d.data() as Media), name: d.id }));
  const match = all
    .filter((m) => m.folder === folder && m.originalName.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return {
    items: match.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), total: match.length, page, pageSize: PAGE_SIZE,
    folders: fsnap.docs.map((d) => d.id).sort().map((name) => ({ name, count: all.filter((m) => m.folder === name).length })),
    rootCount: all.filter((m) => !m.folder).length,
  };
}

export async function deleteMedia(name: string) {
  if (!/^[a-f0-9]{24}$/.test(name)) return { ok: false as const, error: "Tên tệp không hợp lệ." };
  const ref = db().collection("media").doc(name);
  const m = (await ref.get()).data() as Media | undefined;
  if (!m) return { ok: false as const, error: "Không tìm thấy ảnh." };
  const inUse = await findUsages(m.url, m.publicId);
  if (inUse.length) return { ok: false as const, error: "Ảnh đang được dùng trên website nên chưa thể xoá.", inUse };
  await deleteImage(m.publicId);
  await ref.delete();
  return { ok: true as const };
}

export async function createFolder(raw: string) {
  const name = raw.trim();
  if (!FOLDER_RE.test(name)) return { ok: false as const, error: "Tên thư mục tối đa 40 ký tự, chỉ gồm chữ, số, khoảng trắng, - _ ." };
  const ref = db().collection("mediaFolders").doc(name);
  if ((await ref.get()).exists) return { ok: false as const, error: "Thư mục này đã tồn tại." };
  await ref.set({ createdAt: new Date().toISOString() });
  return { ok: true as const, name };
}

export async function deleteFolder(name: string) {
  if (!FOLDER_RE.test(name)) return { ok: false as const, error: "Không tìm thấy thư mục." };
  if ((await db().collection("media").where("folder", "==", name).limit(1).get()).size) return { ok: false as const, error: "Thư mục còn ảnh, hãy xoá ảnh trước." };
  await db().collection("mediaFolders").doc(name).delete();
  return { ok: true as const };
}
