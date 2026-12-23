import type { VisitStats } from "@/lib/visitors";

export function VisitChart({ daily, label }: { daily: number[]; label: string }) {
  const W = 900, H = 260, L = 44, R = 12, T = 12, B = 28;
  const max = Math.max(5, ...daily);
  const step = Math.pow(10, Math.floor(Math.log10(max)));
  const top = Math.ceil(max / step) * step;
  const x = (i: number) => L + (daily.length <= 1 ? 0 : (i * (W - L - R)) / (daily.length - 1));
  const y = (v: number) => T + (1 - v / top) * (H - T - B);
  const line = daily.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const area = `${line} L${x(daily.length - 1).toFixed(1)},${y(0)} L${x(0)},${y(0)} Z`;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(top * f));
  const total = daily.reduce((a, b) => a + b, 0);
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Biểu đồ lượt xem trang theo ngày, tháng ${label}, tổng ${total}`} className="h-auto w-full">
        <defs><linearGradient id="vg" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--brand)" stopOpacity=".35" /><stop offset="100%" stopColor="var(--brand)" stopOpacity=".02" /></linearGradient></defs>
        {ticks.map((t) => <g key={t}><line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke="var(--line)" strokeWidth="1" /><text x={L - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="var(--muted)">{t}</text></g>)}
        <path d={area} fill="url(#vg)" /><path d={line} fill="none" stroke="var(--brand)" strokeWidth="2.2" strokeLinejoin="round" />
        {daily.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="2.4" fill="var(--brand)"><title>{`Ngày ${i + 1}: ${v} lượt xem`}</title></circle>)}
        {daily.map((_, i) => ((i + 1) % 2 === 1 || daily.length < 16) ? <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="10.5" fill="var(--muted)">{i + 1}</text> : null)}
      </svg>
    </figure>
  );
}

export function ShareBars({ rows, empty }: { rows: VisitStats["browsers"]; empty: string }) {
  if (rows.length === 0) return <p className="py-6 text-center text-sm text-muted">{empty}</p>;
  return (
    <ul className="space-y-3">
      {rows.map((r) => (
        <li key={r.name}>
          <div className="mb-1 flex justify-between text-sm"><span>{r.name}</span><span className="font-semibold">{r.pct}%</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-[var(--line)]" role="presentation"><div className="h-full rounded-full bg-brand" style={{ width: `${Math.min(r.pct, 100)}%` }} /></div>
        </li>
      ))}
    </ul>
  );
}
