import { test, expect } from "@playwright/test";
import { seedMockKey } from "./helpers";

// AC (FR2, FR3): Selecting a seeded asset returns platform-specific
// title/description/hashtags for Instagram, Facebook, and Google Business.
test("FR2+FR3: generating an asset returns per-platform title, description, and hashtags", async ({
  page,
}) => {
  await seedMockKey(page);
  await page.goto("/");

  // Select a seeded asset from the gallery.
  await page.getByTestId("asset-card").first().getByTestId("open-review").click();

  // Trigger server-side-style AI generation.
  await page.getByTestId("generate").click();

  // A draft is produced.
  await expect(page.getByTestId("draft-version")).toBeVisible();

  // Instagram (default tab) has non-empty title, description, hashtags.
  await expect(page.getByTestId("field-instagram-title")).not.toHaveValue("");
  await expect(page.getByTestId("field-instagram-description")).not.toHaveValue("");
  await expect(page.getByTestId("field-instagram-hashtags")).not.toHaveValue("");

  // Facebook tab has its own platform-specific content.
  await page.getByTestId("tab-facebook").click();
  await expect(page.getByTestId("field-facebook-title")).not.toHaveValue("");
  await expect(page.getByTestId("field-facebook-description")).not.toHaveValue("");
  await expect(page.getByTestId("field-facebook-hashtags")).not.toHaveValue("");

  // Google Business Profile tab has its own platform-specific content.
  await page.getByTestId("tab-google").click();
  await expect(page.getByTestId("field-google-title")).not.toHaveValue("");
  await expect(page.getByTestId("field-google-description")).not.toHaveValue("");
  await expect(page.getByTestId("field-google-hashtags")).not.toHaveValue("");
});
