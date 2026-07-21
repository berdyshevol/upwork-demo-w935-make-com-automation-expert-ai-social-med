import { test, expect } from "@playwright/test";
import { seedMockKey, FIRST_ASSET_ID } from "./helpers";

// AC (FR4): The review panel shows separate, editable
// Instagram / Facebook / Google Business tabs.
test("FR4: review panel has separate editable per-platform tabs", async ({
  page,
}) => {
  await seedMockKey(page);
  await page.goto(`/asset/${FIRST_ASSET_ID}`);
  await page.getByTestId("generate").click();
  await expect(page.getByTestId("draft-version")).toBeVisible();

  // Three distinct platform tabs exist.
  await expect(page.getByTestId("tab-instagram")).toBeVisible();
  await expect(page.getByTestId("tab-facebook")).toBeVisible();
  await expect(page.getByTestId("tab-google")).toBeVisible();

  // Edit the Instagram title.
  const igTitle = page.getByTestId("field-instagram-title");
  await igTitle.fill("Golden hour on the rooftop — save your seat");
  await expect(igTitle).toHaveValue("Golden hour on the rooftop — save your seat");

  // Switch to Facebook, edit its description independently.
  await page.getByTestId("tab-facebook").click();
  const fbDesc = page.getByTestId("field-facebook-description");
  await fbDesc.fill("Friday looks better from our terrace.");
  await expect(fbDesc).toHaveValue("Friday looks better from our terrace.");

  // Back to Instagram: the earlier edit persisted across the tab switch.
  await page.getByTestId("tab-instagram").click();
  await expect(page.getByTestId("field-instagram-title")).toHaveValue(
    "Golden hour on the rooftop — save your seat",
  );
});
