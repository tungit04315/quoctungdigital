// Thông tin cho trang sửa khối: những chữ / ảnh sửa được và danh sách mà khối đang dùng.
import { SECTIONS } from "@/components/home/blocks";
import { BINDINGS } from "./lists";
import { editable, has, type El } from "./tree";

// Phần lặp lại được quản lý ở trang danh sách tương ứng, không sửa ở đây.
const ITEMS: Record<string, string[]> = {
  header: ["hm-header__nav", "hm-menu__list", "hm-menu__subs"], services: ["hm-stack__item"], projects: ["hm-proj"], showcase: ["hm-shot"],
  customers: ["hm-moment"], wall: ["qt-wall__row"], feedback: ["hm-chat"], partners: ["hm-logo"], packages: ["hm-tabs", "hm-tabpanel"], news: ["hm-tabs", "hm-tabpanel"],
};

export const blockLists = (name: string) => (BINDINGS[name] ?? []).map((b) => b.list);

export const blockFields = (name: string) =>
  editable(SECTIONS[name](), (el: El) => (ITEMS[name] ?? []).some((c) => has(el, c)) || el.type === "select" || el.type === "svg");
