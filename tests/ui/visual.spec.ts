import { test, expect } from "../../fixtures";
import { LoginPage } from "../../pages/LoginPage";
import { InventoryPage } from "../../pages/InventoryPage";

const screenshotOptions = {
  animations: "disabled",
  caret: "hide",
} as const;

test.describe("Login page visual regression", { tag: "@regression" }, () => {
  test.skip(
    ({ browserName }) => browserName !== "chromium",
    "Visual comparisons run in Chromium only",
  );

  test("login panel matches baseline", async ({
    unauthenticatedPage: page,
  }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();

    await expect(loginPage.loginPanel).toBeVisible();
    await expect(loginPage.logo).toHaveText("Swag Labs");
    await expect(loginPage.usernameInput).toHaveValue("");
    await expect(loginPage.passwordInput).toHaveValue("");

    await page.mouse.move(-1, -1);
    await expect(loginPage.loginPanel).toHaveScreenshot(
      "login-panel.png",
      screenshotOptions,
    );
  });
});

test.describe(
  "Inventory page visual regression",
  { tag: "@regression" },
  () => {
    test.skip(
      ({ browserName }) => browserName !== "chromium",
      "Visual comparisons run in Chromium only",
    );

    test("inventory components match baseline", async ({
      authenticatedPage: page,
    }) => {
      const inventoryPage = new InventoryPage(page);
      await inventoryPage.navigate();

      await expect(page).toHaveURL(/\/inventory\.html$/);
      await expect(inventoryPage.header).toBeVisible();
      await expect(inventoryPage.productList).toBeVisible();
      await expect(inventoryPage.pageTitle).toHaveText("Products");
      await expect(inventoryPage.productItems).toHaveCount(6);

      await inventoryPage.sortProducts("az");

      await inventoryPage.productImages.evaluateAll(async (images) => {
        await Promise.all(
          images.map((image) => (image as HTMLImageElement).decode()),
        );
      });

      await page.mouse.move(-1, -1);

      await expect(inventoryPage.header).toHaveScreenshot(
        "inventory-header.png",
        screenshotOptions,
      );
      await expect(inventoryPage.productList).toHaveScreenshot(
        "inventory-list.png",
        screenshotOptions,
      );
    });
  },
);
