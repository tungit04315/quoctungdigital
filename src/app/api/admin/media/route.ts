import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { deleteMedia, listMedia } from "@/lib/cms/media";

export const dynamic = "force-dynamic";
const denied = () => NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });

export async function GET(req: Request) {
  if (!(await getCurrentUser())) return denied();
  const u = new URL(req.url);
  const page = Math.max(1, Math.floor(Number(u.searchParams.get("page"))) || 1);
  return NextResponse.json(await listMedia({ folder: u.searchParams.get("folder") ?? "", q: (u.searchParams.get("q") ?? "").slice(0, 80), page }));
}

export async function DELETE(req: Request) {
  if (req.headers.get("sec-fetch-site") === "cross-site" || !(await getCurrentUser())) return denied();
  const body = await req.json().catch(() => ({}));
  const r = await deleteMedia(String(body?.name ?? ""));
  return r.ok ? NextResponse.json({ ok: true }) : NextResponse.json(r, { status: "inUse" in r ? 409 : 400 });
}
