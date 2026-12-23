import { NextResponse } from "next/server";
import { getCurrentUser, rateLimit } from "@/lib/auth";
import { deleteMedia, listMedia } from "@/lib/media";

export const dynamic = "force-dynamic";

async function adminOnly() {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return { res: NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 }), user: null };
  return { res: null, user };
}

/** Liệt kê ảnh trong kho (chỉ quản trị viên): ?folder=&q=&page= */
export async function GET(req: Request) {
  const g = await adminOnly();
  if (g.res) return g.res;
  const u = new URL(req.url);
  const page = Number(u.searchParams.get("page") ?? "1");
  try {
    return NextResponse.json(listMedia({ folder: u.searchParams.get("folder") ?? "", q: u.searchParams.get("q") ?? "", page: Number.isFinite(page) ? page : 1 }));
  } catch (e) {
    console.error("[kho-anh] không đọc được danh sách ảnh:", e);
    return NextResponse.json({ error: "Không đọc được kho ảnh (lỗi cơ sở dữ liệu). Xem log máy chủ để biết chi tiết." }, { status: 500 });
  }
}

/** Xóa một ảnh: { name }. Từ chối (409) nếu ảnh còn được dùng trong nội dung. */
export async function DELETE(req: Request) {
  const g = await adminOnly();
  if (g.res || !g.user) return g.res!;
  if (!rateLimit(`admin-media-del:${g.user.id}`, 60, 60_000)) return NextResponse.json({ error: "Thao tác quá nhanh, vui lòng thử lại sau." }, { status: 429 });
  let name = "";
  try { name = String(((await req.json()) as { name?: unknown }).name ?? ""); } catch { return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  let r: Awaited<ReturnType<typeof deleteMedia>>;
  try { r = await deleteMedia(name); } catch (e) {
    console.error("[kho-anh] không xóa được ảnh:", e);
    return NextResponse.json({ error: "Không xóa được ảnh (lỗi máy chủ). Xem log để biết chi tiết." }, { status: 500 });
  }
  if (!r.ok) return NextResponse.json({ error: r.error, inUse: r.inUse }, { status: r.inUse ? 409 : 400 });
  return NextResponse.json({ ok: true });
}
