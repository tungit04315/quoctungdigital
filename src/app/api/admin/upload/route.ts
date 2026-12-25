import { NextResponse } from "next/server";
import { getCurrentUser, rateLimit } from "@/lib/auth";
import { saveImage } from "@/lib/cms/media";

export const dynamic = "force-dynamic";

/** Tải một ảnh lên từ trình soạn thảo / kho ảnh (chỉ quản trị viên). */
export async function POST(req: Request) {
  if (req.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  if (!rateLimit(`upload:${user.email}`, 60, 60_000)) return NextResponse.json({ error: "Tải lên quá nhanh, vui lòng thử lại sau." }, { status: 429 });
  const fd = await req.formData().catch(() => null);
  const file = fd?.get("file");
  if (!(file instanceof File) || !file.size) return NextResponse.json({ error: "Chưa chọn ảnh." }, { status: 400 });
  try {
    const r = await saveImage(file, String(fd!.get("folder") ?? "").slice(0, 40));
    return NextResponse.json({ url: r.url, name: r.name });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Không lưu được ảnh." }, { status: 400 });
  }
}
