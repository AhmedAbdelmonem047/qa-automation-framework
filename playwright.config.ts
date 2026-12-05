/// <reference types="node" />

import path from "node:path";
import { defineConfig, devices } from "@playwright/test";
import dotenv from "dotenv";

// Load environment variables from .env file
dotenv.config();

// Path to the authentication file
const authFile = path.resolve("playwright/.auth/user.json");

// Base URL for the application under test
const baseURL = process.env.BASE_URL?.trim() || "https://www.saucedemo.com";

// Available browsers
const availableBrowsers = {
  chromium: devices["Desktop Chrome"],
  firefox: devices["Desktop Firefox"],
  webkit: devices["Desktop Safari"],
} as const;

// Define a type for the browser names
type BrowserName = keyof typeof availableBrowsers;

// Read selected browsers from environment
const selectedBrowsers = [
  ...new Set(
    (process.env.BROWSERS || "chromium,firefox")
      .split(",")
      .map((browser) => browser.trim().toLowerCase())
      .filter(Boolean),
  ),
];

// Validate browser names
const invalidBrowsers = selectedBrowsers.filter(
  (browser) => !(browser in availableBrowsers),
);

// Throw an error if there are invalid browsers or no browsers selected
if (selectedBrowsers.length === 0 || invalidBrowsers.length > 0) {
  throw new Error(
    `Invalid BROWSERS configuration: ${invalidBrowsers.join(", ")}`,
  );
}

// Generate browser projects dynamically
const browserProjects = selectedBrowsers.map((browser) => {
  const browserName = browser as BrowserName;

  return {
    name: browserName,
    use: {
      ...availableBrowsers[browserName],
      storageState: authFile,
      viewport: { width: 1280, height: 720 },
      deviceScaleFactor: 1,
    },
    dependencies: ["setup"],
    testIgnore: "**/api/**/*.spec.ts",
  };
});

export default defineConfig({
  // Directory where test files are located
  testDir: "./tests",
  // Run tests in files in parallel
  fullyParallel: true,
  // Fail the build on CI if you accidentally left test.only in the source code.
  forbidOnly: !!process.env.CI,
  // Test timeout: maximum duration of an individual test
  timeout: 30_000,
  // Assertion timeout
  expect: {
    timeout: 5_000,
  },
  // Retry configuration: 2 retries on CI, no retries locally
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,

  // Reporter configuration: terminal, HTML, and Allure
  reporter: [
    ["list"],
    [
      "html",
      {
        outputFolder: "playwright-report",
        open: "never",
      },
    ],
    [
      "allure-playwright",
      {
        resultsDir: "allure-results",
      },
    ],
  ],

  use: {
    baseURL,
    // Maximum time for individual browser actions
    actionTimeout: 10_000,
    // Maximum time for navigation operations
    navigationTimeout: 15_000,
    // Failure artifacts
    screenshot: "only-on-failure",
    video: "retain-on-failure",
    trace: "retain-on-failure",
    colorScheme: "dark",
    // Reduce motion for accessibility
    reducedMotion: "reduce",
  },

  // Define projects for different browsers and test types
  projects: [
    // Setup project for authentication
    {
      name: "setup",
      testMatch: /auth\.setup\.ts/,
    },
    // API tests project
    {
      name: "api",
      testMatch: "**/api/**/*.spec.ts",
      // API tests own their data and cleanup through test-scoped fixtures.
      workers: 2,
    },
    // UI tests projects for selected browsers
    ...browserProjects,
  ],
});
