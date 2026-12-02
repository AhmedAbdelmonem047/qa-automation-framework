import { test, expect } from "../../fixtures";
import { LoginPage } from "../../pages/LoginPage";
import { InventoryPage } from "../../pages/InventoryPage";
import {
  loginValidationCases,
  sauceDemoUsers,
} from "../../test-data/auth-data";

// Positive login scenarios always start without an existing session.
test(
  "successful login",
  { tag: ["@smoke", "@regression"] },
  async ({ unauthenticatedPage: page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.navigate();
    await loginPage.login(
      sauceDemoUsers.standard.username,
      sauceDemoUsers.standard.password,
    );

    await expect(page).toHaveURL(/inventory/);
    await expect(inventoryPage.productList).toBeVisible();
    await expect(inventoryPage.pageTitle).toHaveText("Products");
    await expect(inventoryPage.productItems).toHaveCount(6);
  },
);

test(
  "Locked-out user cannot log in",
  { tag: "@regression" },
  async ({ unauthenticatedPage: page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.navigate();
    await loginPage.login(
      sauceDemoUsers.lockedOut.username,
      sauceDemoUsers.lockedOut.password,
    );

    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toContainText(
      "Sorry, this user has been locked out",
    );
  },
);

test(
  "Successful login with performance glitch user",
  { tag: "@regression" },
  async ({ unauthenticatedPage: page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    await loginPage.navigate();
    await loginPage.login(
      sauceDemoUsers.performanceGlitch.username,
      sauceDemoUsers.performanceGlitch.password,
    );

    await expect(page).toHaveURL(/inventory/);
    await expect(inventoryPage.productList).toBeVisible({ timeout: 15000 });
    await expect(inventoryPage.pageTitle).toHaveText("Products", {
      timeout: 15000,
    });
    await expect(inventoryPage.productItems).toHaveCount(6, { timeout: 15000 });
  },
);

// Repeated negative and boundary inputs are maintained in test-data/auth-data.ts.
for (const scenario of loginValidationCases) {
  test(
    `Login with ${scenario.name}`,
    { tag: "@regression" },
    async ({ unauthenticatedPage: page }) => {
      const loginPage = new LoginPage(page);

      await loginPage.navigate();
      await loginPage.login(scenario.username, scenario.password);

      await expect(page).toHaveURL(/\/$/);
      await expect(loginPage.errorMessage).toBeVisible();
      await expect(loginPage.errorMessage).toContainText(
        scenario.expectedError,
      );
    },
  );
}

test(
  "Separate browser contexts do not share authenticated sessions",
  { tag: "@regression" },
  async ({ browser, unauthenticatedPage: page1 }) => {
    const baseURL = test.info().project.use.baseURL;

    if (!baseURL) {
      throw new Error("A SauceDemo baseURL is required for the session test.");
    }

    const context2 = await browser.newContext({
      baseURL,
      storageState: { cookies: [], origins: [] },
    });

    try {
      const page2 = await context2.newPage();
      const loginPage1 = new LoginPage(page1);
      const loginPage2 = new LoginPage(page2);
      const inventoryPage1 = new InventoryPage(page1);

      await loginPage1.navigate();
      await loginPage1.login(
        sauceDemoUsers.standard.username,
        sauceDemoUsers.standard.password,
      );

      await expect(page1).toHaveURL(/inventory/);
      await expect(inventoryPage1.productList).toBeVisible();
      await expect(inventoryPage1.pageTitle).toHaveText("Products");
      await expect(inventoryPage1.productItems).toHaveCount(6);

      await page2.goto("/inventory.html");
      await expect(loginPage2.loginButton).toBeVisible();
      await expect(page2).not.toHaveURL(/inventory/);
    } finally {
      await context2.close();
    }
  },
);
