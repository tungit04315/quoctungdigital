"use client";

import { useEffect, useRef, useState } from "react";
import { formatDate } from "@/lib/format";
import { toast } from "@/components/toast/toast-store";
import { ModalShell } from "./ModalShell";

interface Item { name: string; url: string; originalName: string; folder: string; size: number; createdAt: string }
interface Listing { items: Item[]; total: number; page: number; pageSize: number; folders: { name: string; count: number }[]; rootCount: number }

const sizeLabel = (n: number) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);
const ROOT = "Thư mục gốc";

/** Kho ảnh: duyệt, tải lên, lọc, tạo thư mục, xóa ảnh. Bấm đúp (hoặc nút "Chọn ảnh") để chọn ảnh. */
export function MediaBrowser({ onPick, onClose }: { onPick: (url: string) => void; onClose: () => void }) {
  const [folder, setFolder] = useState("");
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [reload, setReload] = useState(0);
  const [res, setRes] = useState<{ key: string; data?: Listing; error?: string } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ text: string; kind: "info" | "error" } | null>(null);
  const [busy, setBusy] = useState("");
  const [newFolder, setNewFolder] = useState<string | null>(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  const key = `${folder}|${q}|${page}|${reload}`;
  const loading = res?.key !== key;
  const data = res?.data;

  useEffect(() => {
    const t = setTimeout(() => { setQ(qInput.trim()); setPage(1); }, 250);
    return () => clearTimeout(t);
  }, [qInput]);

  useEffect(() => {
    const ac = new AbortController();
    const url = `/api/admin/media?folder=${encodeURIComponent(folder)}&q=${encodeURIComponent(q)}&page=${page}`;
    fetch(url, { signal: ac.signal })
      .then(async (r) => {
        const j = (await r.json().catch(() => ({}))) as Listing & { error?: string };
        setRes(r.ok ? { key, data: j } : { key, error: j.error ?? (r.status === 401 ? "Phiên đăng nhập đã hết hạn. Hãy tải lại trang và đăng nhập lại." : `Không tải được kho ảnh (lỗi ${r.status}).`) });
      })
      .catch((e: unknown) => { if ((e as Error).name !== "AbortError") setRes({ key, error: "Không tải được kho ảnh. Kiểm tra kết nối rồi thử lại." }); });
    return () => ac.abort();
  }, [key, folder, q, page]);

  const current = data?.items.find((i) => i.name === selected) ?? null;
  const refresh = () => setReload((n) => n + 1);
  const goFolder = (f: string) => { setFolder(f); setPage(1); setSelected(null); setConfirmDel(false); setMsg(null); };

  const upload = async (files: File[]) => {
    if (!files.length) return;
    let ok = 0, last = "";
    const errors: string[] = [];
    for (let i = 0; i < files.length; i++) {
      setBusy(`Đang tải ảnh ${i + 1}/${files.length}…`);
      const fd = new FormData();
      fd.append("file", files[i]);
      fd.append("folder", folder);
      try {
        const r = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const j = (await r.json()) as { url?: string; error?: string };
        if (r.ok && j.url) { ok++; last = (j as { name?: string }).name ?? ""; } else errors.push(j.error ?? `Không tải được "${files[i].name}".`);
      } catch { errors.push(`Không tải được "${files[i].name}". Kiểm tra kết nối.`); }
    }
    setBusy("");
    setMsg(errors.length ? { text: `${ok ? `Đã tải ${ok} ảnh. ` : ""}${errors.slice(0, 2).join(" ")}`, kind: "error" } : { text: `Đã tải lên ${ok} ảnh.`, kind: "info" });
    if (ok) toast.success(`Đã tải lên ${ok} ảnh.`);
    for (const e of errors.slice(0, 3)) toast.error(e);
    if (last) { setSelected(last); setPage(1); setQInput(""); setQ(""); }
    refresh();
  };

  const makeFolder = async () => {
    const name = (newFolder ?? "").trim();
    if (!name) return;
    setBusy("Đang tạo thư mục…");
    try {
      const r = await fetch("/api/admin/media/folders", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name }) });
      const j = (await r.json()) as { name?: string; error?: string };
      if (!r.ok || !j.name) { setMsg({ text: j.error ?? "Không tạo được thư mục.", kind: "error" }); toast.error(j.error ?? "Không tạo được thư mục."); }
      else { setNewFolder(null); setMsg(null); goFolder(j.name); refresh(); toast.success(`Đã tạo thư mục “${j.name}”.`); }
    } catch { setMsg({ text: "Không tạo được thư mục. Kiểm tra kết nối.", kind: "error" }); toast.error("Không tạo được thư mục. Kiểm tra kết nối."); }
    setBusy("");
  };

  const removeFolder = async () => {
    if (!folder) return;
    const r = await fetch("/api/admin/media/folders", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: folder }) });
    const j = (await r.json()) as { error?: string };
    if (!r.ok) { setMsg({ text: j.error ?? "Không xóa được thư mục.", kind: "error" }); toast.error(j.error ?? "Không xóa được thư mục."); return; }
    goFolder(""); refresh(); toast.success("Đã xóa thư mục.");
  };

  const removeImage = async () => {
    if (!current) return;
    setBusy("Đang xóa…");
    try {
      const r = await fetch("/api/admin/media", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: current.name }) });
      const j = (await r.json()) as { error?: string; inUse?: string[] };
      if (!r.ok) {
        const t = `${j.error ?? "Không xóa được ảnh."}${j.inUse?.length ? ` (đang dùng ở: ${j.inUse.slice(0, 3).join(", ")})` : ""}`;
        setMsg({ text: t, kind: "error" }); toast.error(t);
      } else { setMsg({ text: "Đã xóa ảnh.", kind: "info" }); setSelected(null); refresh(); toast.success("Đã xóa ảnh khỏi kho."); }
    } catch { setMsg({ text: "Không xóa được ảnh. Kiểm tra kết nối.", kind: "error" }); toast.error("Không xóa được ảnh. Kiểm tra kết nối."); }
    setConfirmDel(false); setBusy("");
  };

  const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;
  const inFolder = folder !== "" && data?.folders.find((f) => f.name === folder);

  return (
    <ModalShell
      title="Kho ảnh" onClose={onClose} width={1040} level={2}
      footer={
        <>
          <span className="mb-count">{data ? `Thư mục này có ${data.total} tập tin${q ? " khớp bộ lọc" : ""}` : "Đang tải…"}</span>
          <span className="mb-warn">Lưu ý: việc xóa tập tin sẽ không thể khôi phục.</span>
          <span className="mdl-spacer" />
          <button type="button" className="btn btn-outline" onClick={onClose}>Đóng</button>
          <button type="button" className="btn btn-primary" disabled={!current} onClick={() => current && onPick(current.url)}>Chọn ảnh</button>
        </>
      }
    >
      <div className="mb-tools">
        <input ref={fileInput} type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif,image/avif" className="sr-only" tabIndex={-1} aria-hidden="true"
          onChange={(e) => { void upload([...(e.target.files ?? [])]); e.target.value = ""; }} />
        <button type="button" className="btn btn-outline" disabled={!!busy} onClick={() => fileInput.current?.click()}>Tải lên</button>
        <button type="button" className="btn btn-outline" disabled={!!busy} onClick={() => setNewFolder(newFolder === null ? "" : null)}>Tạo thư mục con</button>
        {inFolder && inFolder.count === 0 && <button type="button" className="btn btn-outline" onClick={() => void removeFolder()}>Xóa thư mục này</button>}
        <input className="input mb-filter" type="search" placeholder="Lọc theo tên tệp" aria-label="Lọc theo tên tệp" value={qInput} onChange={(e) => setQInput(e.target.value)} />
      </div>

      {newFolder !== null && (
        <div className="mb-newfolder">
          <input className="input" autoFocus maxLength={40} placeholder="Tên thư mục" aria-label="Tên thư mục mới" value={newFolder}
            onChange={(e) => setNewFolder(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void makeFolder(); } }} />
          <button type="button" className="btn btn-primary" disabled={!newFolder.trim() || !!busy} onClick={() => void makeFolder()}>Tạo</button>
        </div>
      )}

      {(msg || busy) && <p role="status" className={`mb-msg ${msg?.kind === "error" && !busy ? "is-error" : ""}`}>{busy || msg?.text}</p>}

      <div className="mb-layout">
        <nav className="mb-folders" aria-label="Thư mục ảnh">
          <button type="button" className={`mb-folder ${folder === "" ? "is-active" : ""}`} aria-current={folder === "" || undefined} onClick={() => goFolder("")}>
            <span>{ROOT}</span><small>{data?.rootCount ?? ""}</small>
          </button>
          {data?.folders.map((f) => (
            <button key={f.name} type="button" className={`mb-folder ${folder === f.name ? "is-active" : ""}`} aria-current={folder === f.name || undefined} onClick={() => goFolder(f.name)}>
              <span>{f.name}</span><small>{f.count}</small>
            </button>
          ))}
        </nav>

        <div className="mb-main">
          {res?.error && res.key === key && <p className="mb-empty is-error">{res.error}</p>}
          {!res?.error && !loading && data && data.items.length === 0 && (
            <p className="mb-empty">{q ? "Không có ảnh nào khớp bộ lọc." : "Thư mục này chưa có ảnh. Bấm “Tải lên” để thêm ảnh (JPG, PNG, WEBP, GIF, AVIF, tối đa 5 MB mỗi ảnh)."}</p>
          )}
          <ul className={`mb-grid ${loading ? "is-loading" : ""}`}>
            {data?.items.map((it) => (
              <li key={it.name}>
                <button type="button" className={`mb-card ${selected === it.name ? "is-selected" : ""}`} aria-pressed={selected === it.name} title={it.originalName}
                  onClick={() => { setSelected(it.name); setConfirmDel(false); }} onDoubleClick={() => onPick(it.url)}>
                  <span className="mb-thumb">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.url} alt="" loading="lazy" />
                  </span>
                  <span className="mb-name">{it.originalName}</span>
                  <span className="mb-meta">{formatDate(it.createdAt)}</span>
                  <span className="mb-meta">{sizeLabel(it.size)}</span>
                </button>
              </li>
            ))}
          </ul>
          {data && totalPages > 1 && (
            <div className="mb-pager">
              <button type="button" className="btn btn-outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Trang trước</button>
              <span>Trang {page}/{totalPages}</span>
              <button type="button" className="btn btn-outline" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>Trang sau</button>
            </div>
          )}
          {current && (
            <div className="mb-selected">
              <span className="mb-selname">Đã chọn: <b>{current.originalName}</b></span>
              {confirmDel ? (
                <span className="mb-confirm">
                  Xóa vĩnh viễn ảnh này?
                  <button type="button" className="btn mb-danger" disabled={!!busy} onClick={() => void removeImage()}>Xóa</button>
                  <button type="button" className="btn btn-outline" onClick={() => setConfirmDel(false)}>Giữ lại</button>
                </span>
              ) : (
                <button type="button" className="btn btn-outline" onClick={() => setConfirmDel(true)}>Xóa ảnh</button>
              )}
            </div>
          )}
        </div>
      </div>
    </ModalShell>
  );
}
