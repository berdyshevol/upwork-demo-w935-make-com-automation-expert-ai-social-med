"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useStore } from "@/components/StoreProvider";
import { StatusBadge, TypeBadge } from "@/components/ui";
import { PLATFORMS, type Platform } from "@/lib/seed";
import { getByok, hasLiveKey } from "@/lib/llm";

export default function AssetReviewPage() {
  const params = useParams<{ id: string }>();
  const assetId = params.id;
  const router = useRouter();
  const { assets, drafts, generateFor, updateField, scheduleAsset } = useStore();

  const asset = assets.find((a) => a.id === assetId);
  const draft = drafts[assetId];

  const [activeTab, setActiveTab] = useState<Platform>("instagram");
  const [busy, setBusy] = useState(false);
  const [slot, setSlot] = useState("");
  const [tick, setTick] = useState(0); // force re-read of BYOK after actions

  const byok = useMemo(() => getByok(), [tick]);
  const liveKey = hasLiveKey(byok);

  if (!asset) {
    return (
      <div className="card p-8 text-center">
        <p className="text-slate-300">Asset not found.</p>
        <Link href="/" className="btn-ghost mt-4 inline-flex">
          ← Back to dashboard
        </Link>
      </div>
    );
  }

  async function runGenerate() {
    setBusy(true);
    try {
      await generateFor(assetId);
    } finally {
      setBusy(false);
      setTick((t) => t + 1);
    }
  }

  function approve() {
    if (!slot || !draft) return;
    scheduleAsset(assetId, slot);
    router.push("/scheduled");
  }

  const active = draft?.content[activeTab];

  return (
    <div className="space-y-6">
      <Link href="/" className="text-sm text-slate-400 hover:text-white">
        ← Back to dashboard
      </Link>

      {/* Asset header */}
      <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={asset.thumbnailUrl}
          alt={asset.name}
          className="h-28 w-44 rounded-xl object-cover"
        />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl font-bold">{asset.name}</h1>
            <TypeBadge type={asset.type} />
            <StatusBadge status={asset.status} />
          </div>
          <p className="mt-1 text-sm text-slate-400">{asset.caption}.</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              onClick={runGenerate}
              disabled={busy}
              data-testid={draft ? "regenerate" : "generate"}
              className="btn-primary"
            >
              {busy
                ? "Generating…"
                : draft
                  ? "Regenerate"
                  : "Generate content"}
            </button>
            {draft && (
              <span
                data-testid="draft-version"
                className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-slate-200"
              >
                Draft v{draft.version} ·{" "}
                {draft.source === "live"
                  ? "live AI"
                  : draft.source === "mock"
                    ? "mock AI"
                    : "seeded"}
              </span>
            )}
          </div>

          {/* BYOK gate: hint when no key, badge when live key present. */}
          <div className="mt-3">
            {liveKey ? (
              <span
                data-testid="live-ai-badge"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/30"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Live AI: {byok?.provider} / {byok?.model}
              </span>
            ) : (
              <p
                data-testid="byok-hint"
                className="text-xs text-amber-300/90"
              >
                Choose a provider and paste your API key in{" "}
                <Link href="/settings" className="underline hover:text-amber-200">
                  Settings
                </Link>{" "}
                to enable live AI. Content below uses seeded copy in the meantime.
              </p>
            )}
          </div>
        </div>
      </section>

      {!draft ? (
        <section className="card p-8 text-center text-slate-400">
          No draft yet. Click{" "}
          <span className="font-semibold text-slate-200">Generate content</span>{" "}
          to produce per-platform titles, descriptions, and hashtags.
        </section>
      ) : (
        <section className="card overflow-hidden">
          {/* Platform tabs */}
          <div className="flex flex-wrap gap-1 border-b border-white/10 p-2">
            {PLATFORMS.map((p) => (
              <button
                key={p.id}
                data-testid={`tab-${p.id}`}
                onClick={() => setActiveTab(p.id)}
                className={`rounded-lg px-3 py-2 text-sm font-semibold transition ${
                  activeTab === p.id
                    ? "bg-brand-600 text-white"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Editable per-platform fields */}
          {active && (
            <div className="space-y-4 p-5" data-testid={`panel-${activeTab}`}>
              <div>
                <label className="label" htmlFor="f-title">
                  SEO title
                </label>
                <input
                  id="f-title"
                  data-testid={`field-${activeTab}-title`}
                  className="field"
                  value={active.title}
                  onChange={(e) =>
                    updateField(assetId, activeTab, "title", e.target.value)
                  }
                />
              </div>
              <div>
                <label className="label" htmlFor="f-desc">
                  Description
                </label>
                <textarea
                  id="f-desc"
                  data-testid={`field-${activeTab}-description`}
                  className="field min-h-24"
                  value={active.description}
                  onChange={(e) =>
                    updateField(
                      assetId,
                      activeTab,
                      "description",
                      e.target.value,
                    )
                  }
                />
              </div>
              <div>
                <label className="label" htmlFor="f-tags">
                  Hashtags
                </label>
                <input
                  id="f-tags"
                  data-testid={`field-${activeTab}-hashtags`}
                  className="field"
                  value={active.hashtags.join(" ")}
                  onChange={(e) =>
                    updateField(assetId, activeTab, "hashtags", e.target.value)
                  }
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {active.hashtags.map((t) => (
                    <span
                      key={t}
                      className="rounded-full bg-brand-500/15 px-2 py-0.5 text-xs text-brand-100"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <label className="label" htmlFor="f-post">
                  Post body
                </label>
                <textarea
                  id="f-post"
                  data-testid={`field-${activeTab}-post`}
                  className="field min-h-20"
                  value={active.post}
                  onChange={(e) =>
                    updateField(assetId, activeTab, "post", e.target.value)
                  }
                />
              </div>
            </div>
          )}

          {/* Approve + schedule */}
          <div className="flex flex-wrap items-end gap-4 border-t border-white/10 bg-white/[0.02] p-5">
            <div>
              <label className="label" htmlFor="schedule-at">
                Schedule for
              </label>
              <input
                id="schedule-at"
                data-testid="schedule-at"
                type="datetime-local"
                className="field"
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
              />
            </div>
            <button
              onClick={approve}
              disabled={!slot}
              data-testid="approve"
              className="btn-primary"
            >
              Approve &amp; Schedule
            </button>
            {!slot && (
              <span className="text-xs text-slate-500">
                Pick a date &amp; time to enable approval.
              </span>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
