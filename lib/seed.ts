// Seed data + deterministic content engine for the PostPilot demo.
// This stands in for the "Make.com + OpenAI" pipeline: it turns a detected
// media asset into SEO-optimized, per-platform social copy. It is 100%
// deterministic and needs no API key, so the whole product works in mock mode.

export type Platform = "instagram" | "facebook" | "google";

export const PLATFORMS: { id: Platform; label: string; audience: string }[] = [
  { id: "instagram", label: "Instagram", audience: "visual-first followers" },
  { id: "facebook", label: "Facebook", audience: "community & regulars" },
  { id: "google", label: "Google Business Profile", audience: "local searchers" },
];

export type AssetStatus = "detected" | "review" | "scheduled";

export type MediaAsset = {
  id: string;
  name: string;
  type: "photo" | "video";
  caption: string;
  keywords: string[];
  thumbnailUrl: string;
  status: AssetStatus;
};

export type PlatformContent = {
  title: string;
  description: string;
  hashtags: string[];
  post: string;
};

export type GeneratedContent = Record<Platform, PlatformContent>;

const BRAND = "Brew & Bloom";
const NEIGHBORHOOD = "downtown";

function gradientThumb(
  from: string,
  to: string,
  label: string,
  type: "photo" | "video",
): string {
  const glyph = type === "video" ? "&#9654;" : "&#9673;";
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='480' height='320' viewBox='0 0 480 320'>
<defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
<stop offset='0' stop-color='${from}'/><stop offset='1' stop-color='${to}'/>
</linearGradient></defs>
<rect width='480' height='320' fill='url(#g)'/>
<text x='40' y='250' font-family='sans-serif' font-size='120' fill='rgba(255,255,255,0.9)'>${glyph}</text>
<text x='40' y='295' font-family='sans-serif' font-size='24' font-weight='700' fill='rgba(255,255,255,0.95)'>${label}</text>
</svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const SEED_ASSETS: MediaAsset[] = [
  {
    id: "rooftop-golden-hour",
    name: "Rooftop Golden Hour",
    type: "photo",
    caption: "our rooftop terrace bathed in sunset light",
    keywords: ["rooftop cafe", "golden hour", "sunset coffee"],
    thumbnailUrl: gradientThumb("#f97316", "#db2777", "Rooftop Golden Hour", "photo"),
    status: "detected",
  },
  {
    id: "latte-art-reel",
    name: "Latte Art Reel",
    type: "video",
    caption: "a slow-motion latte art pour",
    keywords: ["latte art", "specialty coffee", "barista craft"],
    thumbnailUrl: gradientThumb("#0ea5e9", "#4f46e5", "Latte Art Reel", "video"),
    status: "detected",
  },
  {
    id: "pastry-flatlay",
    name: "New Season Pastry Flatlay",
    type: "photo",
    caption: "this season's pastry lineup shot from above",
    keywords: ["fresh pastries", "seasonal menu", "local bakery"],
    thumbnailUrl: gradientThumb("#f59e0b", "#b45309", "Pastry Flatlay", "photo"),
    status: "detected",
  },
  {
    id: "live-music-teaser",
    name: "Weekend Live Music Teaser",
    type: "video",
    caption: "the stage set for Friday's acoustic session",
    keywords: ["live music", "weekend events", "acoustic night"],
    thumbnailUrl: gradientThumb("#7c3aed", "#db2777", "Live Music Teaser", "video"),
    status: "detected",
  },
  {
    id: "cold-brew-launch",
    name: "Cold Brew Launch",
    type: "photo",
    caption: "our new small-batch cold brew bottles on ice",
    keywords: ["cold brew", "summer drinks", "new launch"],
    thumbnailUrl: gradientThumb("#0d9488", "#0369a1", "Cold Brew Launch", "photo"),
    status: "detected",
  },
];

export function findAsset(id: string): MediaAsset | undefined {
  return SEED_ASSETS.find((a) => a.id === id);
}

const HOOKS = ["just dropped", "is here", "steals the spotlight", "made for your weekend"];
const CTAS = ["Book your visit.", "See you this week.", "Order ahead today.", "Reserve your table now."];

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function tagify(keyword: string): string {
  return "#" + keyword.replace(/[^a-z0-9]+/gi, "");
}

// Deterministic per-platform generator. `variant` rotates the copy so that a
// Regenerate visibly produces a fresh draft.
export function seededContent(asset: MediaAsset, variant = 1): GeneratedContent {
  const i = (Math.max(1, variant) - 1) % HOOKS.length;
  const hook = HOOKS[i];
  const cta = CTAS[i];
  const kw = asset.keywords;
  const tags = kw.map(tagify);

  return {
    instagram: {
      title: `${asset.name} ${hook}`,
      description: `${cap(asset.caption)} at ${BRAND}. Save this post, tag who you'd bring, and taste it before the week runs out.`,
      hashtags: [...tags, "#coffeelover", "#brewandbloom", "#supportlocal"].slice(0, 10),
      post: `${cap(asset.caption)} — only at ${BRAND}. ${cta}`,
    },
    facebook: {
      title: `${cap(asset.caption)} — this week at ${BRAND}`,
      description: `We could not wait to share this with you. ${cap(asset.caption)}, now part of the ${BRAND} lineup. Swing by ${NEIGHBORHOOD}, grab a seat by the window, and make it a moment worth posting about.`,
      hashtags: [tags[0], "#brewandbloom", "#localfavorites"],
      post: `${cap(asset.caption)}. Tell us in the comments who you're bringing along. ${cta}`,
    },
    google: {
      title: `${BRAND}: ${kw[0]} in ${NEIGHBORHOOD}`,
      description: `${cap(asset.caption)}. Visit ${BRAND} in ${NEIGHBORHOOD} for ${kw.join(", ")}. Open daily — reserve a table or order ahead in a tap.`,
      hashtags: [tags[0], "#downtown", "#opennow"],
      post: `${cap(asset.caption)} at ${BRAND}. ${cta} Find directions, hours, and menu on our profile.`,
    },
  };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Format a timezone-naive `datetime-local` string ("2026-08-15T09:30") for
// display, without any timezone conversion (keeps it deterministic across CI).
export function formatSlot(local: string): string {
  if (!local) return "";
  const [date, time = ""] = local.split("T");
  const [y, mo, da] = date.split("-").map(Number);
  if (!y || !mo || !da) return local;
  return `${MONTHS[mo - 1]} ${da}, ${y} · ${time}`;
}
