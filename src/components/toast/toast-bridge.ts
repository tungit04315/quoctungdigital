import { clearFlashCookieString } from "./flash-client";
import { flashFromCookieString } from "@/lib/flash-shared";
import { toast } from "./toast-store";

/** Một lệnh gọi Server Action của Next.js có header `Next-Action`. */
function isServerAction(input: RequestInfo | URL, init?: RequestInit): boolean {
  const h = init?.headers ?? (typeof Request !== "undefined" && input instanceof Request ? input.headers : undefined);
  if (!h) return false;
  if (typeof Headers !== "undefined" && h instanceof Headers) return h.has("next-action");
  if (Array.isArray(h)) return h.some(([k]) => String(k).toLowerCase() === "next-action");
  return Object.keys(h as Record<string, string>).some((k) => k.toLowerCase() === "next-action");
}

/**
 * Cầu nối giữa server và popup:
 *  1) đọc cookie thông báo do server action ghi (flash) và hiển thị;
 *  2) theo dõi các lệnh gọi Server Action để báo lỗi máy chủ (5xx), tệp quá lớn (413) hoặc mất kết nối.
 * Trả về hàm gỡ bỏ.
 */
export function installToastBridge(): () => void {
  const seen = new Set<string>();
  const drain = () => {
    const items = flashFromCookieString(document.cookie);
    if (!items.length) return;
    for (const it of items) if (!seen.has(it.id)) { seen.add(it.id); toast[it.k](it.t); }
    document.cookie = clearFlashCookieString();
  };
  drain();

  const onVisible = () => { if (document.visibilityState === "visible") drain(); };
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("pageshow", drain);
  const iv = window.setInterval(onVisible, 2000); // dự phòng nếu một lệnh gọi không đi qua fetch

  const orig = window.fetch;
  window.fetch = function patchedFetch(input: RequestInfo | URL, init?: RequestInit) {
    const p = orig.call(window, input, init);
    if (isServerAction(input, init)) {
      p.then(
        (res) => {
          setTimeout(drain, 0);
          if (res.status === 413) toast.error("Dữ liệu gửi lên quá lớn (tối đa 16 MB). Hãy giảm dung lượng ảnh rồi thử lại.");
          else if (res.status >= 500) toast.error("Máy chủ gặp lỗi khi xử lý yêu cầu. Vui lòng thử lại sau.");
        },
        (e: unknown) => { if ((e as { name?: string })?.name !== "AbortError") toast.error("Không kết nối được máy chủ. Kiểm tra mạng rồi thử lại."); },
      );
    }
    return p;
  } as typeof window.fetch;

  return () => {
    window.fetch = orig;
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("pageshow", drain);
    window.clearInterval(iv);
  };
}
