import { test, expect } from "@playwright/test";
import { seedMockKey, FIRST_ASSET_ID } from "./helpers";

// AC (FR6): Regenerate produces a fresh draft, and with the AI key removed the
// app still returns usable seeded content instead of failing.
test("FR6: regenerate produces a fresh draft and still works after the key is removed", async ({
  page,
}) => {
  await seedMockKey(page);
  await page.goto(`/asset/${FIRST_ASSET_ID}`);

  // First draft (v1).
  await page.getByTestId("generate").click();
  await expect(page.getByTestId("draft-version")).toContainText("Draft v1");
  const v1Title = await page.getByTestId("field-instagram-title").inputValue();
  expect(v1Title.length).toBeGreaterThan(0);

  // Regenerate -> fresh draft (v2), copy visibly changes.
  await page.getByTestId("regenerate").click();
  await expect(page.getByTestId("draft-version")).toContainText("Draft v2");
  const v2Title = await page.getByTestId("field-instagram-title").inputValue();
  expect(v2Title.length).toBeGreaterThan(0);
  expect(v2Title).not.toEqual(v1Title);

  // Remove the AI key, then regenerate again: the app must degrade to seeded
  // content instead of failing.
  await page.evaluate(() => window.localStorage.removeItem("byok"));
  await page.getByTestId("regenerate").click();
  await expect(page.getByTestId("draft-version")).toContainText("Draft v3");
  await expect(page.getByTestId("draft-version")).toContainText("seeded");

  // Content is still present and usable (no crash, non-empty fields).
  await expect(page.getByTestId("field-instagram-title")).not.toHaveValue("");
  await expect(page.getByTestId("field-instagram-description")).not.toHaveValue("");

  // And the BYOK hint reappears now that there is no key.
  await expect(page.getByTestId("byok-hint")).toBeVisible();
});
