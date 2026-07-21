// BYOK (Bring Your Own Key) content generation.
//
// All live LLM calls go through the Vercel AI SDK and run BROWSER -> PROVIDER
// directly using the visitor's own key from localStorage. The Vercel server
// never sees the key and never bills anyone. If no key is set (the default
// "mock mode"), or a live call fails, we fall back to the deterministic seeded
// generator so the whole product keeps working.

import { generateObject } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { z } from "zod";
import {
  seededContent,
  type GeneratedContent,
  type MediaAsset,
} from "./seed";

export const BYOK_KEY = "byok";

export type Byok = { provider: string; apiKey: string; model: string };

export type ProviderId = "anthropic" | "openai" | "google";

export const PROVIDERS: {
  id: ProviderId;
  label: string;
  keyLabel: string;
  models: string[];
}[] = [
  {
    id: "anthropic",
    label: "Anthropic",
    keyLabel: "Anthropic API key",
    models: ["claude-haiku-4-5", "claude-sonnet-4-6", "claude-opus-4-7"],
  },
  {
    id: "openai",
    label: "OpenAI",
    keyLabel: "OpenAI API key",
    models: ["gpt-4o-mini", "gpt-4o", "o1-mini"],
  },
  {
    id: "google",
    label: "Google",
    keyLabel: "Google API key",
    models: ["gemini-2.0-flash", "gemini-2.5-pro"],
  },
];

export function getByok(): Byok | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(BYOK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Byok>;
    if (parsed && typeof parsed.apiKey === "string" && parsed.apiKey.trim()) {
      return {
        provider: String(parsed.provider ?? ""),
        apiKey: parsed.apiKey,
        model: String(parsed.model ?? ""),
      };
    }
    return null;
  } catch {
    return null;
  }
}

// A visitor has "live AI" only when a provider + non-empty key are saved.
export function hasLiveKey(byok: Byok | null = getByok()): boolean {
  return !!(byok && byok.provider && byok.apiKey.trim());
}

export type GenerationSource = "live" | "mock" | "seed";

const platformSchema = z.object({
  title: z.string(),
  description: z.string(),
  hashtags: z.array(z.string()),
  post: z.string(),
});

const contentSchema = z.object({
  instagram: platformSchema,
  facebook: platformSchema,
  google: platformSchema,
});

function modelFor(byok: Byok) {
  switch (byok.provider) {
    case "anthropic":
      return createAnthropic({
        apiKey: byok.apiKey,
        // Required for direct browser -> Anthropic calls (BYOK).
        headers: { "anthropic-dangerous-direct-browser-access": "true" },
      })(byok.model);
    case "openai":
      return createOpenAI({ apiKey: byok.apiKey })(byok.model);
    case "google":
      return createGoogleGenerativeAI({ apiKey: byok.apiKey })(byok.model);
    default:
      throw new Error(`Unsupported provider: ${byok.provider}`);
  }
}

async function liveGenerate(asset: MediaAsset): Promise<GeneratedContent> {
  const model = modelFor(getByok() as Byok);
  const { object } = await generateObject({
    model,
    schema: contentSchema,
    prompt:
      `You are the social media manager for the cafe "Brew & Bloom" in downtown. ` +
      `A ${asset.type} titled "${asset.name}" was just approved; it shows ${asset.caption}. ` +
      `Target keywords: ${asset.keywords.join(", ")}. ` +
      `Write SEO-optimized, distinct content for Instagram, Facebook, and Google Business Profile. ` +
      `Each platform needs a punchy title, a description, a hashtags array, and a ready-to-publish post body. ` +
      `Match each platform's voice; do not repeat the same copy across platforms.`,
  });
  return object as GeneratedContent;
}

// Single entry point used by the UI. Never throws — worst case it returns the
// deterministic seeded draft, so the demo can never hard-fail on a bad key.
export async function generateContent(
  asset: MediaAsset,
  variant: number,
): Promise<{ content: GeneratedContent; source: GenerationSource }> {
  const byok = getByok();

  // Default / no key -> deterministic seeded content (works everywhere).
  if (!hasLiveKey(byok)) {
    return { content: seededContent(asset, variant), source: "seed" };
  }

  // Test / offline sentinel provider -> deterministic canned content, no network.
  if (byok!.provider === "mock") {
    return { content: seededContent(asset, variant), source: "mock" };
  }

  try {
    const content = await liveGenerate(asset);
    return { content, source: "live" };
  } catch {
    // Any live-call failure (bad key, rate limit, offline) degrades gracefully.
    return { content: seededContent(asset, variant), source: "seed" };
  }
}
