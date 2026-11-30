import { test as setup, expect } from "@playwright/test";
import path from "node:path";
import fs from "node:fs/promises";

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

  // Create the authentication directory if it doesn't exist.
  await fs.mkdir(path.dirname(authFile), {
    recursive: true,
  });

  // Save cookies and local storage.
  await page.context().storageState({ path: authFile });
});
