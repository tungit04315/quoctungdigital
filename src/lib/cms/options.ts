import { listRows } from "./content";
import { COLLECTIONS, type Field } from "./schema";

/** Danh sách lựa chọn cho các ô tham chiếu (nhóm giá, danh mục tin, mục cha). */
export async function loadOptions(fields: Field[]) {
  const refs = [...new Set(fields.flatMap((f) => (f.ref ? [f.ref] : [])))];
  return Object.fromEntries(await Promise.all(refs.map(async (r) => [
    r, (await listRows(r)).map((x) => ({ id: x.id, label: String(x[COLLECTIONS[r].title]) })),
  ] as const)));
}
