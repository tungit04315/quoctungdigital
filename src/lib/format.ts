export function formatVnd(n: number): string {
  return new Intl.NumberFormat("vi-VN").format(Math.round(n)) + "đ";
}

export function formatDate(iso: string): string {
  const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T") + "Z");
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", dateStyle: "short", timeStyle: "short" });
}

/** Chuẩn hóa số điện thoại Việt Nam về dạng chỉ gồm chữ số, bắt đầu bằng 0. */
export function normalizePhone(input: string): string {
  let p = input.replace(/[^\d+]/g, "");
  if (p.startsWith("+84")) p = "0" + p.slice(3);
  else if (p.startsWith("84") && p.length === 11) p = "0" + p.slice(2);
  return p;
}

export function isValidVnPhone(input: string): boolean {
  return /^0(3|5|7|8|9)\d{8}$/.test(normalizePhone(input));
}
