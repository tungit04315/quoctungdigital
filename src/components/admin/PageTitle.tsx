export function PageTitle({ title, desc, children }: { title: string; desc?: string; children?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div><h1 className="text-2xl font-extrabold text-navy">{title}</h1>{desc && <p className="mt-1 text-sm text-muted">{desc}</p>}</div>
      {children}
    </div>
  );
}
