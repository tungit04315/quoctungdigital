import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { createFolder, deleteFolder } from "@/lib/cms/media";

export const dynamic = "force-dynamic";

async function handle(req: Request, run: typeof createFolder | typeof deleteFolder) {
  if (req.headers.get("sec-fetch-site") === "cross-site" || !(await getCurrentUser())) return NextResponse.json({ error: "Chưa đăng nhập quản trị." }, { status: 401 });
  const body = await req.json().catch(() => ({}));
  const r = await run(String(body?.name ?? ""));
  return NextResponse.json(r, { status: r.ok ? 200 : 400 });
}

export const POST = (req: Request) => handle(req, createFolder);
export const DELETE = (req: Request) => handle(req, deleteFolder);
