import { clientKey, getCurrentUser, rateLimit } from "@/lib/auth";
import { recordView } from "@/lib/cms/stats";

export async function POST(req: Request) {
  if (req.headers.get("sec-fetch-site") === "same-origin" && rateLimit(`view:${await clientKey()}`, 30, 60_000) && !(await getCurrentUser())) {
    await recordView(req.headers.get("user-agent") ?? "").catch((e) => console.warn("Không ghi được lượt xem:", e));
  }
  return new Response(null, { status: 204 });
}
