/// <reference types="node" />

import path from "node:path";
import { defineConfig, devices } from "@playwright/test";
import "dotenv/config";

const authFile = path.resolve("playwright/.auth/user.json");
const baseURL = process.env.BASE_URL?.trim() || "https://www.saucedemo.com";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  reporter: [
    ["list"],
    [
      "html",
      {
        outputFolder: "playwright-report",
        open: "never",
      },
    ],
  ],

  use: {
    baseURL,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    colorScheme: "light",
    reducedMotion: "reduce",
  },

  projects: [
    {
      name: "setup",
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: "api",
      testMatch: "**/api/**/*.spec.ts",
      workers: 1,
    },
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"],
        storageState: authFile,
        viewport: { width: 1280, height: 720 },
        deviceScaleFactor: 1,
      },
      dependencies: ["setup"],
      testIgnore: "**/api/**/*.spec.ts",
    },
    {
      name: "firefox",
      use: {
        ...devices["Desktop Firefox"],
        storageState: authFile,
        viewport: { width: 1280, height: 720 },
        deviceScaleFactor: 1,
      },
      dependencies: ["setup"],
      testIgnore: "**/api/**/*.spec.ts",
    },
    {
      name: "webkit",
      use: {
        ...devices["Desktop Safari"],
        storageState: authFile,
        viewport: { width: 1280, height: 720 },
        deviceScaleFactor: 1,
      },
      dependencies: ["setup"],
      testIgnore: "**/api/**/*.spec.ts",
    },
  ],
});
