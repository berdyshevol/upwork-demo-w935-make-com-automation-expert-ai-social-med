import type { AssetStatus } from "@/lib/seed";

const STATUS_STYLES: Record<AssetStatus, { label: string; className: string }> = {
  detected: {
    label: "Detected",
    className: "bg-sky-500/15 text-sky-300 ring-sky-500/30",
  },
  review: {
    label: "In review",
    className: "bg-amber-500/15 text-amber-300 ring-amber-500/30",
  },
  scheduled: {
    label: "Scheduled",
    className: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/30",
  },
};

export function StatusBadge({ status }: { status: AssetStatus }) {
  const s = STATUS_STYLES[status];
  return (
    <span
      data-testid={`status-${status}`}
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${s.className}`}
    >
      {s.label}
    </span>
  );
}

export function TypeBadge({ type }: { type: "photo" | "video" }) {
  return (
    <span className="inline-flex items-center rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-slate-300">
      {type}
    </span>
  );
}
