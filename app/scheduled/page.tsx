"use client";

import Link from "next/link";
import { useStore } from "@/components/StoreProvider";
import { formatSlot } from "@/lib/seed";
import type { ScheduledPost } from "@/components/StoreProvider";

export default function ScheduledPage() {
  const { scheduled } = useStore();

  // Group posts by asset for a calendar-style summary.
  const groups = new Map<string, ScheduledPost[]>();
  for (const post of scheduled) {
    const list = groups.get(post.assetId) ?? [];
    list.push(post);
    groups.set(post.assetId, list);
  }
  const grouped = Array.from(groups.values()).sort((a, b) =>
    a[0].scheduledAt.localeCompare(b[0].scheduledAt),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Scheduled queue
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Mock Metricool calendar — approved posts handed off for publishing.
          </p>
        </div>
        <Link href="/" className="btn-ghost">
          ← Back to dashboard
        </Link>
      </div>

      {grouped.length === 0 ? (
        <div
          data-testid="scheduled-empty"
          className="card p-10 text-center text-slate-400"
        >
          No scheduled posts yet. Generate content for an asset, then approve it
          with a date &amp; time to see it here.
        </div>
      ) : (
        <div className="space-y-4" data-testid="scheduled-list">
          {grouped.map((posts) => {
            const first = posts[0];
            return (
              <article
                key={first.assetId}
                data-testid="scheduled-group"
                data-asset-id={first.assetId}
                className="card overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-white/[0.02] px-5 py-3">
                  <h2 className="font-semibold" data-testid="scheduled-asset-name">
                    {first.assetName}
                  </h2>
                  <span
                    data-testid="scheduled-at-label"
                    className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-500/30"
                  >
                    {formatSlot(first.scheduledAt)}
                  </span>
                </div>
                <ul className="divide-y divide-white/5">
                  {posts.map((post) => (
                    <li
                      key={post.id}
                      className="flex flex-col gap-1 px-5 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div>
                        <div className="text-sm font-semibold text-brand-200">
                          {post.platformLabel}
                        </div>
                        <div className="text-sm text-slate-300">
                          {post.content.title}
                        </div>
                      </div>
                      <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] uppercase tracking-wide text-slate-400">
                        {post.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
