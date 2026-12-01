/// <reference types="node" />

import path from "node:path";
import { defineConfig, devices } from "@playwright/test";
import "dotenv/config";

const authFile = path.resolve("playwright/.auth/user.json");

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
    baseURL: process.env.BASE_URL ?? "https://www.saucedemo.com",
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    colorScheme: "light",
    reducedMotion: "reduce",
  },

  projects: [
    // Authentication setup
    {
      name: "setup",
      testMatch: /auth\.setup\.ts/,
    },

    // API tests: no browser authentication required
    {
      name: "api",
      testMatch: "**/api/**/*.spec.ts",
      workers: 1,
    },

    // Chromium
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

    // Firefox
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

    // WebKit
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
