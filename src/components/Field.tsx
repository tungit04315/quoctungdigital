export function Field({
  id, label, error, children, hint,
}: { id: string; label: string; error?: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export function FormAlert({ state }: { state: { ok?: boolean; error?: string; message?: string } }) {
  if (state.ok && state.message) return <p role="status" className="rounded-xl border border-green-200 bg-green-50 p-3 text-sm font-medium text-ok">{state.message}</p>;
  if (state.error) return <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-medium text-danger">{state.error}</p>;
  return null;
}

export function Spinner() {
  return <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white motion-reduce:animate-none" aria-hidden="true" />;
}
