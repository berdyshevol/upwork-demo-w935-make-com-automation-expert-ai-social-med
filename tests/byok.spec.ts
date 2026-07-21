import { test, expect } from "@playwright/test";
import { seedMockKey, FIRST_ASSET_ID } from "./helpers";

// BYOK gate: with no key saved, live AI is disabled and the inline hint shows.
test("BYOK gate: no key shows the hint and no live-AI badge", async ({ page }) => {
  await page.goto(`/asset/${FIRST_ASSET_ID}`);

  await expect(page.getByTestId("byok-hint")).toBeVisible();
  await expect(page.getByTestId("byok-hint")).toContainText(
    "Choose a provider and paste your API key",
  );
  await expect(page.getByTestId("live-ai-badge")).toHaveCount(0);
});

// BYOK happy path: with a key saved, live AI is enabled and generation works
// with the mock LM returning deterministic output.
test("BYOK happy path: with a key the live-AI badge shows and generation works", async ({
  page,
}) => {
  await seedMockKey(page);
  await page.goto(`/asset/${FIRST_ASSET_ID}`);

  await expect(page.getByTestId("live-ai-badge")).toBeVisible();
  await expect(page.getByTestId("live-ai-badge")).toContainText("Live AI");
  await expect(page.getByTestId("byok-hint")).toHaveCount(0);

  await page.getByTestId("generate").click();
  await expect(page.getByTestId("draft-version")).toContainText("mock AI");
  await expect(page.getByTestId("field-instagram-title")).not.toHaveValue("");
});
