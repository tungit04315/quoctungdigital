/* eslint-disable @next/next/no-img-element -- ảnh xem trước (blob/đường dẫn tải lên), không tối ưu qua next/image */
"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "@/components/toast/toast-store";
import { useKeepForm } from "@/components/useKeepForm";
import { useUnsavedGuard } from "./useUnsavedGuard";
import { Field, FormAlert, Spinner } from "@/components/Field";
import { saveProduct, type AdminState } from "@/app/admin/actions";
import type { Brand, Category, Product } from "@/lib/queries";
import { RichEditor } from "./RichEditor";
import { ImageDrop } from "./ImageDrop";
import { ImageEditor } from "./ImageEditor";
import { MAX_IMAGE_BYTES, shrinkImage, validImageFile } from "./imageTools";
import { Icon } from "./Icon";
import { CategoryPicker } from "./CategoryPicker";

/** Một ảnh trong biểu mẫu: ảnh đã lưu (url) hoặc ảnh mới chọn (file + preview). */
interface Pic { key: string; url: string; file: File | null; preview: string; title: string; sort: string }
const MAX_GALLERY = 20;
let picSeq = 0;
const newKey = () => `n${Date.now().toString(36)}${picSeq++}`;

interface Row { key: number; id: number; storage: string; color: string; price: string; sale: string; stock: string; del: boolean }
const initial: AdminState = {};

export function ProductForm({ product, categories, brands }: { product?: Product; categories: Category[]; brands: Brand[] }) {
  const [avatar, setAvatar] = useState<Pic | null>(() => (product && product.hasAvatar && product.images[0] ? { key: "avatar", url: product.images[0], file: null, preview: product.images[0], title: "", sort: "" } : null));
  const [gallery, setGallery] = useState<Pic[]>(() => {
    if (!product) return [];
    const rest = product.hasAvatar ? product.images.slice(1) : product.images;
    return rest.map((url, i) => ({ key: `e${i}`, url, file: null, preview: url, title: product.imageTitles[url] ?? "", sort: String(i + 1) }));
  });
  const [editing, setEditing] = useState(false);
  const [notice, setNoticeRaw] = useState("");
  const setNotice = (t: string) => { setNoticeRaw(t); if (t) toast.warning(t); }; // vừa hiện dưới ô ảnh vừa hiện popup

  // Gửi kèm ảnh đại diện và album (đang giữ trong state) cùng biểu mẫu.
  const extend = (fd: FormData) => {
    fd.set("avatar_url", avatar && !avatar.file ? avatar.url : "");
    if (avatar?.file) fd.set("avatar_file", avatar.file);
    for (const g of gallery) {
      fd.append("g_key", g.key);
      fd.set(`g_url_${g.key}`, g.file ? "" : g.url);
      fd.set(`g_title_${g.key}`, g.title);
      fd.set(`g_sort_${g.key}`, g.sort);
      if (g.file) fd.set(`g_file_${g.key}`, g.file);
    }
  };
  const [state, onSubmit, pending] = useKeepForm(saveProduct, initial, { extend });
  const guard = useUnsavedGuard(state);
  const [seq, setSeq] = useState(1000);
  const [rows, setRows] = useState<Row[]>(
    product?.variants.length
      ? product.variants.map((v, i) => ({ key: i, id: v.id, storage: v.storage, color: v.color, price: String(v.price), sale: v.sale_price ? String(v.sale_price) : "", stock: String(v.stock), del: false }))
      : [{ key: 0, id: 0, storage: "", color: "", price: "", sale: "", stock: "0", del: false }],
  );
  const update = (key: number, patch: Partial<Row>) => setRows((r) => r.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  const addRow = () => { setRows((r) => [...r, { key: seq, id: 0, storage: "", color: "", price: "", sale: "", stock: "0", del: false }]); setSeq(seq + 1); };
  const removeRow = (row: Row) => setRows((r) => (row.id ? r.map((x) => (x.key === row.key ? { ...x, del: !x.del } : x)) : r.filter((x) => x.key !== row.key)));

  const saleEnd = product?.sale_ends_at ? product.sale_ends_at.slice(0, 10) : "";

  // Kiểm tra, thu nhỏ rồi nhận ảnh; báo lỗi cho tệp không hợp lệ.
  const prepare = async (files: File[]): Promise<File[]> => {
    const out: File[] = [];
    const bad: string[] = [];
    for (const f of files) {
      if (!validImageFile(f)) { bad.push(`“${f.name}” không phải ảnh JPG, PNG, WEBP, GIF hoặc AVIF.`); continue; }
      const g = await shrinkImage(f);
      if (g.size > MAX_IMAGE_BYTES) { bad.push(`“${f.name}” vượt quá 5MB.`); continue; }
      out.push(g);
    }
    setNotice(bad.join(" "));
    return out;
  };
  const pickAvatar = async (files: File[]) => {
    const [f] = await prepare(files);
    if (!f) return;
    if (avatar?.file) URL.revokeObjectURL(avatar.preview);
    setAvatar({ key: "avatar", url: "", file: f, preview: URL.createObjectURL(f), title: "", sort: "" });
    guard.markDirty();
  };
  const addGallery = async (files: File[]) => {
    const ok = await prepare(files);
    if (!ok.length) return;
    setGallery((g) => {
      const room = MAX_GALLERY - g.length;
      if (ok.length > room) setNotice(`Album tối đa ${MAX_GALLERY} ảnh.`);
      const add = ok.slice(0, Math.max(0, room)).map((f, i) => ({ key: newKey(), url: "", file: f, preview: URL.createObjectURL(f), title: "", sort: String(g.length + i + 1) }));
      return [...g, ...add];
    });
    guard.markDirty();
  };
  const patchPic = (key: string, patch: Partial<Pic>) => { setGallery((g) => g.map((x) => (x.key === key ? { ...x, ...patch } : x))); guard.markDirty(); };
  const removePic = (key: string) => {
    setGallery((g) => { const x = g.find((i) => i.key === key); if (x?.file) URL.revokeObjectURL(x.preview); return g.filter((i) => i.key !== key); });
    guard.markDirty();
  };
  const sortGallery = () => setGallery((g) => [...g].sort((a, b) => (parseInt(a.sort, 10) || 9999) - (parseInt(b.sort, 10) || 9999)));

  return (
    <form onSubmit={onSubmit} onChange={guard.markDirty} className="space-y-5" encType="multipart/form-data">
      {product && <input type="hidden" name="id" value={product.id} />}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <div className="space-y-5">
          <section className="adm-card" aria-labelledby="g">
            <h2 id="g" className="adm-card-h">Thông tin Sản phẩm</h2>
            <div className="adm-card-b space-y-4">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,14rem)_1fr]">
                <Field id="pf-code" label="Mã sản phẩm:"><input id="pf-code" name="code" className="input" defaultValue={product?.code} placeholder="Mã sản phẩm" maxLength={60} /></Field>
                <Field id="pf-name" label="Tên sản phẩm *"><input id="pf-name" name="name" className="input" defaultValue={product?.name} required maxLength={160} /></Field>
              </div>
              <Field id="pf-slug" label="Đường dẫn (slug)" hint="Để trống để tự tạo từ tên. Đổi slug sẽ đổi URL sản phẩm."><input id="pf-slug" name="slug" className="input" defaultValue={product?.slug} maxLength={160} /></Field>
              <Field id="pf-short" label="Mô tả ngắn"><input id="pf-short" name="short_desc" className="input" defaultValue={product?.short_desc} maxLength={300} /></Field>
            </div>
          </section>

          <section className="adm-card" aria-labelledby="nd">
            <h2 id="nd" className="adm-card-h">Nội dung</h2>
            <div className="adm-card-b">
              <label htmlFor="pf-desc" className="label">Mô tả chi tiết:</label>
              <RichEditor id="pf-desc" name="description" defaultValue={product?.description} onDirty={guard.markDirty} />
            </div>
          </section>

          <section className="adm-card" aria-labelledby="v">
            <div className="adm-card-h flex items-center justify-between gap-3"><h2 id="v">Phiên bản, giá & tồn kho</h2><button type="button" onClick={addRow} className="btn btn-outline !min-h-9 !px-3 text-sm">+ Thêm phiên bản</button></div>
            <div className="adm-card-b space-y-3">
              <p className="text-xs text-muted">Giá tính bằng VNĐ. Giá khuyến mãi (nếu có) phải thấp hơn giá niêm yết.</p>
              {rows.map((r, i) => (
                <div key={r.key} className={`rounded-xl border border-line p-3 ${r.del ? "bg-red-50 opacity-70" : ""}`}>
                  <input type="hidden" name="v_id" value={r.id} />
                  {r.del && <input type="hidden" name="v_delete" value={i} />}
                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    <label className="text-xs font-semibold">Dung lượng/cấu hình<input name="v_storage" className="input mt-1" value={r.storage} onChange={(e) => update(r.key, { storage: e.target.value })} placeholder="256GB" /></label>
                    <label className="text-xs font-semibold">Màu sắc<input name="v_color" className="input mt-1" value={r.color} onChange={(e) => update(r.key, { color: e.target.value })} placeholder="Titan tự nhiên" /></label>
                    <label className="text-xs font-semibold">Giá niêm yết<input name="v_price" inputMode="numeric" className="input mt-1" value={r.price} onChange={(e) => update(r.key, { price: e.target.value })} placeholder="25990000" /></label>
                    <label className="text-xs font-semibold">Giá khuyến mãi<input name="v_sale" inputMode="numeric" className="input mt-1" value={r.sale} onChange={(e) => update(r.key, { sale: e.target.value })} placeholder="Để trống nếu không có" /></label>
                    <label className="text-xs font-semibold">Tồn kho<input name="v_stock" inputMode="numeric" className="input mt-1" value={r.stock} onChange={(e) => update(r.key, { stock: e.target.value })} /></label>
                  </div>
                  <button type="button" onClick={() => removeRow(r)} className="mt-2 text-xs font-semibold text-danger hover:underline">{r.del ? "Hoàn tác xóa" : r.id ? "Xóa phiên bản này khi lưu" : "Bỏ dòng này"}</button>
                </div>
              ))}
            </div>
          </section>

          <section className="adm-card" aria-labelledby="s">
            <h2 id="s" className="adm-card-h">Thông số kỹ thuật</h2>
            <div className="adm-card-b">
              <Field id="pf-specs" label="Thông số (mỗi dòng một mục, dạng “Tên: Giá trị”)"><textarea id="pf-specs" name="specs" rows={8} className="input font-mono text-sm" defaultValue={product?.specs.map(([k, v]) => `${k}: ${v}`).join("\n")} maxLength={4000} placeholder={"Màn hình: 6.7 inch OLED\nChip: A18 Pro\nRAM: 8GB"} /></Field>
            </div>
          </section>

          <section className="adm-card" aria-labelledby="bst">
            <h2 id="bst" className="adm-card-h">Bộ sưu tập Sản phẩm</h2>
            <div className="adm-card-b space-y-4">
              <p className="text-sm font-bold text-muted">Album ảnh: (jpg, gif, png, jpeg, webp, avif)</p>
              <ImageDrop id="pf-album" multiple onFiles={addGallery} hint={`Tối đa ${MAX_GALLERY} ảnh · mỗi ảnh ≤ 5MB (ảnh lớn được tự thu nhỏ)`} />
              {gallery.length > 0 && (
                <ul className="adm-thumb-grid" aria-label="Album ảnh">
                  {gallery.map((g, i) => (
                    <li key={g.key} className={`adm-thumb ${g.file ? "is-new" : ""}`}>
                      <div className="adm-thumb-img"><img src={g.preview} alt={g.title || `Ảnh ${i + 1}`} /></div>
                      <button type="button" className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg text-muted hover:bg-red-50 hover:text-danger" aria-label={`Xóa ảnh ${i + 1}`} onClick={() => removePic(g.key)}><Icon name="trash" size={18} /></button>
                      <input className="input !min-h-9" inputMode="numeric" value={g.sort} aria-label={`Thứ tự ảnh ${i + 1}`} onChange={(e) => patchPic(g.key, { sort: e.target.value.replace(/\D/g, "").slice(0, 3) })} onBlur={sortGallery} />
                      <input className="input !min-h-9" placeholder="Tiêu đề" maxLength={120} value={g.title} aria-label={`Tiêu đề ảnh ${i + 1}`} onChange={(e) => patchPic(g.key, { title: e.target.value })} />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>

        <div className="space-y-5 lg:sticky lg:top-20">
          <section className="adm-card" aria-labelledby="av">
            <h2 id="av" className="adm-card-h">Ảnh đại diện</h2>
            <div className="adm-card-b space-y-3">
              {avatar ? (
                <>
                  <div className="adm-thumb-img mx-auto !aspect-square max-w-[280px] border border-line bg-white"><img src={avatar.preview} alt="Ảnh đại diện sản phẩm" /></div>
                  <div className="flex flex-wrap justify-center gap-2">
                    <button type="button" className="btn btn-primary !min-h-10" onClick={() => setEditing(true)}>Chỉnh sửa ảnh</button>
                    <button type="button" className="btn btn-outline !min-h-10 text-danger" onClick={() => { if (avatar.file) URL.revokeObjectURL(avatar.preview); setAvatar(null); guard.markDirty(); }}>Gỡ ảnh</button>
                  </div>
                </>
              ) : <p className="rounded-xl bg-surface p-3 text-center text-sm text-muted">Chưa có ảnh đại diện. Website sẽ hiện hình minh họa mặc định.</p>}
              <ImageDrop id="pf-avatar" compact onFiles={pickAvatar} hint="Width: 800 px – Height: 800 px (jpg, gif, png, jpeg, webp)" />
              {editing && avatar && <ImageEditor src={avatar.preview} onClose={() => setEditing(false)} onApply={(f) => { if (avatar.file) URL.revokeObjectURL(avatar.preview); setAvatar({ key: "avatar", url: "", file: f, preview: URL.createObjectURL(f), title: "", sort: "" }); setEditing(false); guard.markDirty(); }} />}
            </div>
          </section>

          <section className="adm-card" aria-labelledby="pl">
            <h2 id="pl" className="adm-card-h">Phân loại</h2>
            <div className="adm-card-b space-y-4">
              <Field id="pf-cat" label="Danh mục *" hint="Chỉ hiện danh mục cấp thấp nhất (không còn danh mục con). Gõ để tìm nhanh."><CategoryPicker id="pf-cat" categories={categories} defaultValue={product?.category_id ?? null} onPick={guard.markDirty} /></Field>
              <Field id="pf-brand" label="Thương hiệu *"><select id="pf-brand" name="brand_id" className="input" defaultValue={product?.brand_id} required>{brands.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}</select></Field>
              <Field id="pf-cond" label="Tình trạng"><select id="pf-cond" name="condition" className="input" defaultValue={product?.condition ?? "new"}><option value="new">Mới 100%</option><option value="used">Đã qua sử dụng</option></select></Field>
              <Field id="pf-war" label="Bảo hành"><input id="pf-war" name="warranty" className="input" defaultValue={product?.warranty ?? "12 tháng"} maxLength={80} /></Field>
              <Field id="pf-sale" label="Khuyến mãi đến hết ngày" hint="Để trống nếu không giới hạn."><input id="pf-sale" name="sale_ends" type="date" className="input" defaultValue={saleEnd} /></Field>
            </div>
          </section>

          <section className="adm-card" aria-labelledby="ht">
            <h2 id="ht" className="adm-card-h">Hiển thị</h2>
            <div className="adm-card-b">
              <fieldset className="grid gap-1">
                <legend className="sr-only">Trạng thái hiển thị</legend>
                {[["active", "Đang bán", product?.active ?? true], ["featured", "Nổi bật", product?.featured], ["is_new", "Sản phẩm mới", product?.is_new], ["bestseller", "Bán chạy", product?.bestseller]].map(([n, l, v]) => (
                  <label key={String(n)} className="flex min-h-9 items-center gap-2 text-sm"><input type="checkbox" name={String(n)} defaultChecked={!!v} className="h-4 w-4 accent-[#ff5a1f]" /> {String(l)}</label>
                ))}
              </fieldset>
            </div>
          </section>
        </div>
      </div>

      {notice && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-danger">{notice}</p>}
      <FormAlert state={state} />
      <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-white/90 p-3 shadow-lg backdrop-blur">
        <button type="submit" className="btn btn-primary" disabled={pending}>{pending ? <><Spinner /> Đang lưu…</> : "Lưu sản phẩm"}</button>
        <Link href="/admin/san-pham" className="btn btn-outline" onClick={(e) => { if (guard.dirty && !window.confirm("Bạn có thay đổi chưa lưu. Rời trang và bỏ các thay đổi này?")) e.preventDefault(); }}>Quay lại</Link>{guard.dirty && !pending && <span className="text-xs text-muted">Có thay đổi chưa lưu</span>}
      </div>
    </form>
  );
}
