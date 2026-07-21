"use client";

import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { StatusBadge, TypeBadge } from "@/components/ui";

export default function DashboardPage() {
  const { assets, scheduled } = useStore();

  const detected = assets.filter((a) => a.status === "detected").length;
  const inReview = assets.filter((a) => a.status === "review").length;
  const scheduledAssets = assets.filter((a) => a.status === "scheduled").length;

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Detected media</h1>
          <p className="mt-1 max-w-xl text-sm text-slate-400">
            New approved assets from the Google Drive watch folder, ready to turn
            into per-platform posts. Pick one to generate and review AI copy.
          </p>
        </div>
        <div className="flex gap-2">
          <Stat label="Detected" value={detected} />
          <Stat label="In review" value={inReview} />
          <Stat label="Scheduled" value={scheduledAssets} />
        </div>
      </section>

      <section
        data-testid="asset-gallery"
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      >
        {assets.map((asset) => (
          <article
            key={asset.id}
            data-testid="asset-card"
            data-asset-id={asset.id}
            className="card flex flex-col overflow-hidden"
          >
            <div className="relative aspect-[3/2] w-full">
              {/* Seeded thumbnails are inline SVG data URIs (no network). */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={asset.thumbnailUrl}
                alt={asset.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute left-2 top-2">
                <TypeBadge type={asset.type} />
              </div>
              <div className="absolute right-2 top-2">
                <StatusBadge status={asset.status} />
              </div>
            </div>
            <div className="flex flex-1 flex-col gap-3 p-4">
              <div>
                <h2 className="font-semibold" data-testid="asset-name">
                  {asset.name}
                </h2>
                <p className="mt-0.5 text-sm text-slate-400">{asset.caption}.</p>
              </div>
              <Link
                href={`/asset/${asset.id}`}
                data-testid="open-review"
                className="btn-primary mt-auto w-full"
              >
                {asset.status === "detected"
                  ? "Generate content"
                  : "Open review"}
              </Link>
            </div>
          </article>
        ))}
      </section>

      <section className="card flex flex-wrap items-center justify-between gap-4 p-5">
        <div>
          <h3 className="font-semibold">Scheduled queue (mock Metricool)</h3>
          <p className="mt-1 text-sm text-slate-400">
            {scheduled.length === 0
              ? "Nothing scheduled yet — approve a draft to add it to the queue."
              : `${scheduled.length} post${scheduled.length === 1 ? "" : "s"} queued across platforms.`}
          </p>
        </div>
        <Link href="/scheduled" className="btn-ghost">
          View scheduled queue →
        </Link>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="card px-4 py-2 text-center">
      <div className="text-xl font-bold">{value}</div>
      <div className="text-[11px] uppercase tracking-wide text-slate-400">
        {label}
      </div>
    </div>
  );
}
