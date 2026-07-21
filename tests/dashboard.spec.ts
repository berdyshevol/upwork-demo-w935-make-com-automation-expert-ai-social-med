import { test, expect } from "@playwright/test";
import { FIRST_ASSET_NAME } from "./helpers";

// AC (FR1): The dashboard renders seeded approved assets on first paint.
test("FR1: dashboard renders seeded approved assets with status badges on first paint", async ({
  page,
}) => {
  await page.goto("/");

  const gallery = page.getByTestId("asset-gallery");
  await expect(gallery).toBeVisible();

  const cards = page.getByTestId("asset-card");
  await expect(cards).toHaveCount(5);

  // First seeded asset is present by name.
  await expect(
    page.getByTestId("asset-name").filter({ hasText: FIRST_ASSET_NAME }),
  ).toBeVisible();

  // Seeded assets start as "Detected" on first paint.
  await expect(page.getByTestId("status-detected").first()).toBeVisible();
});
