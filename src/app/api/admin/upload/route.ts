import { NextResponse } from "next/server";
import { getCurrentUser, rateLimit } from "@/lib/auth";
import { saveImage } from "@/lib/uploads";

export const dynamic = "force-dynamic";

/** Tải một ảnh lên từ trình soạn thảo nội dung (chỉ quản trị viên). Trả về { url }. */
export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  if (!rateLimit(`admin-upload:${user.id}`, 60, 60_000)) return NextResponse.json({ error: "Tải lên quá nhanh, vui lòng thử lại sau." }, { status: 429 });
  let file: FormDataEntryValue | null = null;
  let folder = "";
  try { const fd = await req.formData(); file = fd.get("file"); folder = String(fd.get("folder") ?? ""); } catch { return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 }); }
  if (!(file instanceof File) || file.size === 0) return NextResponse.json({ error: "Chưa chọn ảnh." }, { status: 400 });
  const r = await saveImage(file, { folder });
  if (r.error || !r.url) return NextResponse.json({ error: r.error ?? "Không lưu được ảnh." }, { status: 400 });
  return NextResponse.json({ url: r.url });
}
