"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  SEED_ASSETS,
  type AssetStatus,
  type GeneratedContent,
  type MediaAsset,
  type Platform,
  type PlatformContent,
} from "@/lib/seed";
import { generateContent, type GenerationSource } from "@/lib/llm";

export type Draft = {
  version: number;
  source: GenerationSource;
  content: GeneratedContent;
};

export type ScheduledPost = {
  id: string;
  assetId: string;
  assetName: string;
  platform: Platform;
  platformLabel: string;
  content: PlatformContent;
  scheduledAt: string; // datetime-local string ("2026-08-15T09:30")
  status: "scheduled";
};

type StoreState = {
  assets: MediaAsset[];
  drafts: Record<string, Draft>;
  scheduled: ScheduledPost[];
};

type StoreValue = StoreState & {
  ready: boolean;
  generateFor: (assetId: string) => Promise<GenerationSource>;
  updateField: (
    assetId: string,
    platform: Platform,
    field: keyof PlatformContent,
    value: string,
  ) => void;
  scheduleAsset: (assetId: string, scheduledAt: string) => void;
  status: (assetId: string) => AssetStatus;
};

const STORAGE_KEY = "postpilot-state-v1";

const StoreContext = createContext<StoreValue | null>(null);

function seededState(): StoreState {
  return {
    assets: SEED_ASSETS.map((a) => ({ ...a })),
    drafts: {},
    scheduled: [],
  };
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>(seededState);
  const [ready, setReady] = useState(false);

  // Hydrate from localStorage once, client-side only.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as StoreState;
        if (parsed && Array.isArray(parsed.assets)) {
          setState({
            assets: parsed.assets.length ? parsed.assets : seededState().assets,
            drafts: parsed.drafts ?? {},
            scheduled: parsed.scheduled ?? [],
          });
        }
      }
    } catch {
      // Ignore corrupt storage and start from seed.
    }
    setReady(true);
  }, []);

  // Persist on every change (after hydration).
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage may be unavailable (private mode); demo still works in memory.
    }
  }, [state, ready]);

  const value = useMemo<StoreValue>(() => {
    return {
      ...state,
      ready,

      generateFor: async (assetId) => {
        const asset = state.assets.find((a) => a.id === assetId);
        if (!asset) return "seed";
        const nextVersion = (state.drafts[assetId]?.version ?? 0) + 1;
        const { content, source } = await generateContent(asset, nextVersion);
        setState((s) => ({
          ...s,
          drafts: {
            ...s.drafts,
            [assetId]: { version: nextVersion, source, content },
          },
          assets: s.assets.map((a) =>
            a.id === assetId && a.status === "detected"
              ? { ...a, status: "review" }
              : a,
          ),
        }));
        return source;
      },

      updateField: (assetId, platform, field, val) =>
        setState((s) => {
          const draft = s.drafts[assetId];
          if (!draft) return s;
          const current = draft.content[platform];
          const nextField =
            field === "hashtags"
              ? val
                  .split(/[\s,]+/)
                  .map((t) => t.trim())
                  .filter(Boolean)
              : val;
          return {
            ...s,
            drafts: {
              ...s.drafts,
              [assetId]: {
                ...draft,
                content: {
                  ...draft.content,
                  [platform]: { ...current, [field]: nextField },
                },
              },
            },
          };
        }),

      scheduleAsset: (assetId, scheduledAt) =>
        setState((s) => {
          const asset = s.assets.find((a) => a.id === assetId);
          const draft = s.drafts[assetId];
          if (!asset || !draft) return s;
          const posts: ScheduledPost[] = (
            Object.keys(draft.content) as Platform[]
          ).map((platform) => ({
            id: `${assetId}-${platform}-${scheduledAt}`,
            assetId,
            assetName: asset.name,
            platform,
            platformLabel:
              platform === "google"
                ? "Google Business Profile"
                : platform.charAt(0).toUpperCase() + platform.slice(1),
            content: draft.content[platform],
            scheduledAt,
            status: "scheduled",
          }));
          // Replace any prior scheduling of the same asset.
          const others = s.scheduled.filter((p) => p.assetId !== assetId);
          return {
            ...s,
            scheduled: [...others, ...posts],
            assets: s.assets.map((a) =>
              a.id === assetId ? { ...a, status: "scheduled" } : a,
            ),
          };
        }),

      status: (assetId) =>
        state.assets.find((a) => a.id === assetId)?.status ?? "detected",
    };
  }, [state, ready]);

  // Render children only after hydration to avoid SSR/localStorage mismatch.
  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center text-slate-400">
        Loading PostPilot…
      </div>
    );
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
