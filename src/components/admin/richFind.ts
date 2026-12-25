/** Tìm văn bản trong vùng soạn thảo, trả về các Range (kể cả khi chữ bị chia qua nhiều thẻ như <b>, <i>). */
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function findRanges(root: HTMLElement, query: string, matchCase: boolean, whole: boolean): Range[] {
  if (!query) return [];
  const nodes: Text[] = [];
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) nodes.push(n as Text);
  const starts: number[] = [];
  let all = "";
  for (const n of nodes) { starts.push(all.length); all += n.data; }
  const body = esc(query);
  const re = new RegExp(whole ? `(?<![\\p{L}\\p{N}_])${body}(?![\\p{L}\\p{N}_])` : body, matchCase ? "gu" : "giu");
  const at = (pos: number, end: boolean): [Text, number] => {
    let i = nodes.length - 1;
    while (i > 0 && starts[i] > pos - (end ? 1 : 0)) i--;
    return [nodes[i], pos - starts[i]];
  };
  const out: Range[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(all)) && out.length < 2000) {
    if (!m[0]) { re.lastIndex++; continue; }
    const r = document.createRange();
    const [sn, so] = at(m.index, false);
    const [en, eo] = at(m.index + m[0].length, true);
    r.setStart(sn, so); r.setEnd(en, eo);
    out.push(r);
  }
  return out;
}
