import { statusLabel } from "@/lib/config";

const TONE: Record<string, "warn" | "info" | "ok" | "danger"> = {
  pending: "warn", confirmed: "info", shipping: "info", completed: "ok", cancelled: "danger",
};

export function OrderStatusBadge({ status }: { status: string }) {
  return <span className="adm-badge" data-tone={TONE[status] ?? "info"}>{statusLabel(status)}</span>;
}
