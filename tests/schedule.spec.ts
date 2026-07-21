import { test, expect } from "@playwright/test";
import { FIRST_ASSET_ID, FIRST_ASSET_NAME } from "./helpers";

// AC (FR5): Approving with a chosen date/time moves the asset into the
// Scheduled queue visible on /scheduled, and updates the asset's status.
test("FR5: approving with a date/time moves the asset into the scheduled queue", async ({
  page,
}) => {
  // No key needed — seeded content is enough to schedule.
  await page.goto(`/asset/${FIRST_ASSET_ID}`);
  await page.getByTestId("generate").click();
  await expect(page.getByTestId("draft-version")).toBeVisible();

  // Pick a slot and approve.
  await page.getByTestId("schedule-at").fill("2026-08-15T09:30");
  await page.getByTestId("approve").click();

  // Redirected to the scheduled queue, which now lists the asset + slot.
  await expect(page).toHaveURL(/\/scheduled$/);
  await expect(page.getByTestId("scheduled-list")).toBeVisible();
  await expect(
    page.getByTestId("scheduled-asset-name").filter({ hasText: FIRST_ASSET_NAME }),
  ).toBeVisible();
  await expect(
    page.getByTestId("scheduled-at-label").first(),
  ).toContainText("Aug 15, 2026 · 09:30");

  // Dashboard reflects the new "Scheduled" status for that asset.
  await page.goto("/");
  const card = page
    .getByTestId("asset-card")
    .filter({ hasText: FIRST_ASSET_NAME });
  await expect(card.getByTestId("status-scheduled")).toBeVisible();
});
