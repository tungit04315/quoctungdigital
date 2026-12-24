import { clientKey, rateLimit } from "@/lib/auth";
import { getDb } from "@/lib/db";

const back = (state: "ok" | "loi" | "cho") =>
  new Response(null, { status: 303, headers: { Location: `/?gui=${state}#hm-contact` } });

export async function POST(req: Request) {
  // Chặn gửi form từ website khác.
  if (req.headers.get("sec-fetch-site") === "cross-site") return new Response(null, { status: 403 });
  const form = await req.formData().catch(() => null);
  if (!form) return back("loi");
  const get = (k: string, max: number) => String(form.get(k) ?? "").trim().slice(0, max);
  const name = get("name", 80), phone = get("phone", 20), need = get("require", 200);
  if (!name || !/^[\d\s.+-]{8,}$/.test(phone)) return back("loi");
  if (!rateLimit(`contact:${await clientKey()}`, 5, 600_000)) return back("cho");
  const message = need && need !== "0" ? `Cần tư vấn: ${need}` : "Đăng ký thiết kế từ trang chủ";
  getDb().prepare("INSERT INTO contacts (name, phone, message) VALUES (?, ?, ?)").run(name, phone, message);
  return back("ok");
}
