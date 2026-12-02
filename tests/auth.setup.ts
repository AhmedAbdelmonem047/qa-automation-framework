import { test as setup, expect } from "@playwright/test";
import path from "node:path";
import fs from "node:fs/promises";
import { LoginPage } from "../pages/LoginPage";

const authFile = path.resolve("playwright/.auth/user.json");

setup("authenticate with SauceDemo", async ({ page }) => {
  const username = process.env.SAUCEDEMO_USERNAME;
  const password = process.env.SAUCEDEMO_PASSWORD;

  if (!username || !password) {
    throw new Error(
      "Missing SAUCEDEMO_USERNAME or SAUCEDEMO_PASSWORD environment variables",
    );
  }

  const loginPage = new LoginPage(page);
  await loginPage.navigate();
  await loginPage.login(username, password);

  await expect(page).toHaveURL(/inventory\.html/);

  await fs.mkdir(path.dirname(authFile), { recursive: true });
  await page.context().storageState({ path: authFile });
});
