import { test, expect } from "@playwright/test";

// BYOK Settings UI: provider/key-label/model controls, save + clear persistence.
test("Settings: provider, key label, and model dropdown update; save + clear persist", async ({
  page,
}) => {
  await page.goto("/settings");

  // Default provider is Anthropic with its key label and default model.
  await expect(page.getByTestId("provider-select")).toHaveValue("anthropic");
  await expect(page.locator('label[for="api-key"]')).toContainText(
    "Anthropic API key",
  );
  await expect(page.getByTestId("model-select")).toHaveValue("claude-haiku-4-5");

  // Switching provider updates the key label and the model options.
  await page.getByTestId("provider-select").selectOption("openai");
  await expect(page.locator('label[for="api-key"]')).toContainText(
    "OpenAI API key",
  );
  await expect(page.getByTestId("model-select")).toHaveValue("gpt-4o-mini");

  // Save persists a single JSON blob under localStorage.byok.
  await page.getByTestId("api-key-input").fill("sk-test-123");
  await page.getByTestId("save-byok").click();
  await expect(page.getByTestId("saved-indicator")).toBeVisible();

  const saved = await page.evaluate(() => window.localStorage.getItem("byok"));
  expect(saved).toBeTruthy();
  const parsed = JSON.parse(saved as string);
  expect(parsed.provider).toBe("openai");
  expect(parsed.model).toBe("gpt-4o-mini");
  expect(parsed.apiKey).toBe("sk-test-123");

  // Clear wipes it.
  await page.getByTestId("clear-byok").click();
  const cleared = await page.evaluate(() =>
    window.localStorage.getItem("byok"),
  );
  expect(cleared).toBeNull();
});
