# PostPilot — AI Social Publishing Pipeline (Demo)

## Live demo

https://upwork-demo-w935-make-com-automatio.vercel.app


A working, deployable stand-in for a **Make.com + OpenAI + Metricool** social
automation. It proves the automation logic end-to-end: detect approved media →
generate SEO-optimized, per-platform content with AI → route it through a human
review/edit step → approve with a date/time → hand it to a scheduling queue.

This is a demo of the *pipeline logic and AI integration*, not the final wiring
(no real Google Drive polling or live Metricool posting).

## What it demonstrates

- **Detected-media dashboard** (`/`) — a gallery of seeded "approved" Google
  Drive assets, each with a status badge, plus a scheduled-queue summary.
- **AI generation** — one call produces structured, per-platform content
  (SEO title, description, hashtags, post body) for **Instagram**, **Facebook**,
  and **Google Business Profile**.
- **Review & edit** (`/asset/[id]`) — a tabbed, fully editable review panel,
  one tab per platform. **Regenerate** swaps in a fresh draft.
- **Approve & schedule** — pick a date/time; the post moves into a mock
  Metricool queue visible at **`/scheduled`**, and the asset's status updates.
- **Server route** (`/api/generate`) — the deterministic, key-free server step
  of the pipeline (returns seeded per-platform content).

## Bring Your Own Key (BYOK)

The app runs **fully in mock mode with no API key** — every non-AI feature
works, and generation falls back to deterministic seeded copy.

To enable **live AI**, open **Settings** and bring your own key:

- Providers: **Anthropic**, **OpenAI**, **Google** (via the Vercel AI SDK).
- Your key is saved only in your browser's `localStorage` (key `byok`) and calls
  go **browser → provider** directly. The server never sees or stores your key,
  and the deployed demo never bills anyone but you.

## Tech stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Vercel AI SDK (`ai`, `@ai-sdk/anthropic`, `@ai-sdk/openai`, `@ai-sdk/google`)
- Playwright (behavioral acceptance tests)

## Run locally

```bash
pnpm install
pnpm exec playwright install --with-deps chromium   # first time only
pnpm dev        # http://localhost:3000
```

## Test

```bash
pnpm test       # Playwright acceptance suite (one test per PRD acceptance criterion)
```

## Build

```bash
pnpm build
```
