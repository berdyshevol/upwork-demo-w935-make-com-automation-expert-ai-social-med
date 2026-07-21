import { NextResponse } from "next/server";
import { findAsset, seededContent } from "@/lib/seed";

// Server-side step of the pipeline (stands in for the Make.com "generate"
// module). It is deterministic and uses NO API keys or credentials — live AI
// is a BYOK, browser-side enhancement handled in lib/llm.ts. This endpoint
// always returns usable seeded per-platform content so the pipeline never
// hard-fails when a key is absent.
export const runtime = "nodejs";

export async function POST(req: Request) {
  let body: { assetId?: string; variant?: number } = {};
  try {
    body = await req.json();
  } catch {
    // empty / invalid body -> treated as defaults below
  }

  const asset = body.assetId ? findAsset(body.assetId) : undefined;
  if (!asset) {
    return NextResponse.json(
      { error: "Unknown assetId" },
      { status: 400 },
    );
  }

  const variant = Number.isFinite(body.variant) ? Number(body.variant) : 1;
  return NextResponse.json({
    assetId: asset.id,
    source: "seed",
    content: seededContent(asset, variant),
  });
}
