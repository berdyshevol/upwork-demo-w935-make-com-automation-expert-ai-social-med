import type { Page } from "@playwright/test";

// Seed a BYOK config into localStorage BEFORE the app loads.
// The "mock" sentinel provider makes lib/llm.ts return deterministic canned
// content with no network call — tests never need a real API key.
export async function seedMockKey(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem(
      "byok",
      JSON.stringify({ provider: "mock", apiKey: "test", model: "mock" }),
    );
  });
}

export const FIRST_ASSET_ID = "rooftop-golden-hour";
export const FIRST_ASSET_NAME = "Rooftop Golden Hour";
