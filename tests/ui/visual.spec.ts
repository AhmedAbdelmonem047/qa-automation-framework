import { test, expect } from "@playwright/test";

const screenshotOptions = {
  animations: "disabled",
  caret: "hide",
} as const;

// Login page: always start with an unauthenticated browser context.
test.describe("Login page visual regression", () => {
  test.use({
    storageState: {
      cookies: [],
      origins: [],
    },
  });

  test.skip(
    ({ browserName }) => browserName !== "chromium",
    "Visual comparisons run in Chromium only",
  );

  test("login panel matches baseline", async ({ page }) => {
    await page.goto("/");

    const loginPanel = page.locator(".login_wrapper-inner");

    await expect(loginPanel).toBeVisible();
    await expect(page.locator(".login_logo")).toHaveText("Swag Labs");
    await expect(page.locator("#user-name")).toHaveValue("");
    await expect(page.locator("#password")).toHaveValue("");

    // Avoid capturing a hover state.
    await page.mouse.move(-1, -1);

    await expect(loginPanel).toHaveScreenshot(
      "login-panel.png",
      screenshotOptions,
    );
  });
});

// Inventory page: reuse the existing authenticated storage state.
test.describe("Inventory page visual regression", () => {
  test.use({
    storageState: "playwright/.auth/user.json",
  });

  test.skip(
    ({ browserName }) => browserName !== "chromium",
    "Visual comparisons run in Chromium only",
  );

  test("inventory components match baseline", async ({ page }) => {
    await page.goto("/inventory.html");

    await expect(page).toHaveURL(/\/inventory\.html$/);

    const inventoryHeader = page.locator(".header_container");
    const inventoryList = page.locator(".inventory_list");

    await expect(inventoryHeader).toBeVisible();
    await expect(inventoryList).toBeVisible();
    await expect(page.locator(".title")).toHaveText("Products");
    await expect(page.locator(".inventory_item")).toHaveCount(6);

    // Explicitly restore the default product ordering.
    await page.locator(".product_sort_container").selectOption("az");

    // Ensure product images are decoded before capturing screenshots.
    await inventoryList.locator("img").evaluateAll(async (images) => {
      await Promise.all(
        images.map((image) => (image as HTMLImageElement).decode()),
      );
    });

    await page.mouse.move(-1, -1);

    await expect(inventoryHeader).toHaveScreenshot(
      "inventory-header.png",
      screenshotOptions,
    );

    await expect(inventoryList).toHaveScreenshot(
      "inventory-list.png",
      screenshotOptions,
    );
  });
});
