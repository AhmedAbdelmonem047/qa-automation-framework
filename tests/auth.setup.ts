import { test as setup, expect } from "@playwright/test";
import path from "node:path";

const authFile = path.resolve("playwright/.auth/user.json");

setup("authenticate with SauceDemo", async ({ page }) => {
  const username = process.env.SAUCEDEMO_USERNAME;
  const password = process.env.SAUCEDEMO_PASSWORD;

  if (!username || !password) {
    throw new Error(
      "Missing SAUCEDEMO_USERNAME or SAUCEDEMO_PASSWORD environment variables",
    );
  }

  await page.goto("/");

  await page.locator('[data-test="username"]').fill(username);
  await page.locator('[data-test="password"]').fill(password);

  await page.getByRole("button", { name: "Login", exact: true }).click();

  // Verify that authentication succeeded.
  await expect(page).toHaveURL(/inventory\.html/);

  // Save cookies and local storage.
  await page.context().storageState({ path: authFile });
});
