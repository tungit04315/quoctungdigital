import { NextResponse } from "next/server";
import { getCurrentUser, rateLimit } from "@/lib/auth";
import { createFolder, deleteFolder } from "@/lib/media";

export const dynamic = "force-dynamic";

async function body(req: Request): Promise<string | null> {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return null;
  if (!rateLimit(`admin-media-folder:${user.id}`, 30, 60_000)) return "";
  try { return String(((await req.json()) as { name?: unknown }).name ?? ""); } catch { return ""; }
}

/** Tạo thư mục: { name } */
export async function POST(req: Request) {
  const name = await body(req);
  if (name === null) return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  let r: ReturnType<typeof createFolder>;
  try { r = createFolder(name); } catch (e) { console.error("[kho-anh] không tạo được thư mục:", e); return NextResponse.json({ error: "Không tạo được thư mục (lỗi máy chủ)." }, { status: 500 }); }
  return r.ok ? NextResponse.json({ name: r.name }) : NextResponse.json({ error: r.error }, { status: 400 });
}

/** Xóa thư mục rỗng: { name } */
export async function DELETE(req: Request) {
  const name = await body(req);
  if (name === null) return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  let r: ReturnType<typeof deleteFolder>;
  try { r = deleteFolder(name); } catch (e) { console.error("[kho-anh] không xóa được thư mục:", e); return NextResponse.json({ error: "Không xóa được thư mục (lỗi máy chủ)." }, { status: 500 }); }
  return r.ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: r.error }, { status: 400 });
}
