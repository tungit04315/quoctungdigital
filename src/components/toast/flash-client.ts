import { FLASH_COOKIE } from "@/lib/flash-shared";

/** Chuỗi gán vào `document.cookie` để xóa cookie thông báo sau khi đã hiển thị. */
export const clearFlashCookieString = () => `${FLASH_COOKIE}=; Max-Age=0; path=/; SameSite=Lax`;
