import { redirect } from "next/navigation";

// Địa chỉ cũ /admin/danh-muc chuyển sang danh mục cấp 1.
export default function AdminCategoriesIndex() {
  redirect("/admin/danh-muc/cap-1");
}
