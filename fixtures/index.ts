import {
  test as base,
  expect,
  type APIRequestContext,
  type Page,
} from "@playwright/test";

import { createApiToken, getApiBaseUrl } from "../utils/api-auth";
import { ApiClient } from "../utils/api-client";

export type AuthenticatedUser = {
  username: string;
  token: string;
};

export type BookingCleanup = {
  /** Register a booking immediately after the API returns its ID. */
  track: (bookingId: number) => void;
  /** Remove a booking from cleanup only after deletion is verified. */
  forget: (bookingId: number) => void;
};

type CustomFixtures = {
  bookingCleanup: BookingCleanup;
  apiContext: APIRequestContext;
  authenticatedUser: AuthenticatedUser;
  authenticatedApiContext: APIRequestContext;
  authenticatedPage: Page;
  unauthenticatedPage: Page;
};

export const test = base.extend<CustomFixtures>({
  // Owns only the booking IDs created by the current test. Because this is a
  // test-scoped fixture, parallel tests never share a mutable cleanup list.
  bookingCleanup: async ({ apiContext, playwright }, use) => {
    const bookingIds = new Set<number>();

    const cleanup: BookingCleanup = {
      track: (bookingId) => {
        if (!Number.isInteger(bookingId) || bookingId <= 0) {
          throw new Error(`Invalid booking ID passed to cleanup: ${bookingId}`);
        }
        bookingIds.add(bookingId);
      },
      forget: (bookingId) => {
        bookingIds.delete(bookingId);
      },
    };

    await use(cleanup);

    if (bookingIds.size === 0) {
      return;
    }

    const username = process.env.API_USERNAME;
    const password = process.env.API_PASSWORD;

    if (!username || !password) {
      throw new Error(
        `Cannot clean up bookings [${[...bookingIds].join(", ")}]: API_USERNAME or API_PASSWORD is missing.`,
      );
    }

    let cleanupContext: APIRequestContext | undefined;
    const failures: string[] = [];

    try {
      const token = await createApiToken(apiContext, { username, password });
      cleanupContext = await playwright.request.newContext({
        baseURL: getApiBaseUrl(),
        extraHTTPHeaders: {
          Accept: "application/json",
          Cookie: `token=${token}`,
        },
      });

      const cleanupApi = new ApiClient(cleanupContext);

      for (const bookingId of bookingIds) {
        try {
          const deleteResponse = await cleanupContext.delete(
            `/booking/${bookingId}`,
            {
              headers: {
                Accept: "application/json",
                Cookie: `token=${token}`,
              },
            },
          );

          const deleteStatus = deleteResponse.status();
          const deleteBody = await deleteResponse.text();

          // Verify the final state instead of relying only on DELETE status.
          const verificationResponse = await cleanupApi.getBooking(bookingId);

          const verificationStatus = verificationResponse.status();

          if (verificationStatus === 404) {
            // The resource is gone. An unexpected DELETE status is
            // recorded as a warning, not a cleanup failure.
            if (![201, 404].includes(deleteStatus)) {
              console.warn(
                `[Booking cleanup warning] Booking ${bookingId}: ` +
                  `DELETE returned ${deleteStatus}, but GET confirmed 404. ` +
                  `Response: ${deleteBody}`,
              );
            }

            continue;
          }

          if (verificationStatus === 200) {
            failures.push(
              `Booking ${bookingId}: DELETE returned ${deleteStatus}, ` +
                `but the booking still exists (GET 200). ` +
                `Response: ${deleteBody}`,
            );

            continue;
          }

          failures.push(
            `Booking ${bookingId}: unable to verify cleanup. ` +
              `DELETE returned ${deleteStatus}; ` +
              `GET returned ${verificationStatus}.`,
          );
        } catch (error) {
          failures.push(
            `Booking ${bookingId}: ${
              error instanceof Error ? error.message : String(error)
            }`,
          );
        }
      }
    } catch (error) {
      failures.push(
        `Booking cleanup setup failed: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      await cleanupContext?.dispose();
    }

    if (failures.length > 0) {
      throw new Error(`Booking cleanup failed:\n${failures.join("\n")}`);
    }
  },

  // Unauthenticated Restful Booker request context.
  apiContext: async ({ playwright }, use) => {
    const context = await playwright.request.newContext({
      baseURL: getApiBaseUrl(),
      extraHTTPHeaders: {
        Accept: "application/json",
      },
    });

    try {
      await use(context);
    } finally {
      await context.dispose();
    }
  },

  // Obtain and validate a Restful Booker authentication token.
  authenticatedUser: async ({ apiContext }, use) => {
    const username = process.env.API_USERNAME;
    const password = process.env.API_PASSWORD;

    if (!username || !password) {
      throw new Error(
        "API_USERNAME or API_PASSWORD is missing from the environment.",
      );
    }

    const token = await createApiToken(apiContext, { username, password });
    await use({ username, token });
  },

  // Authenticated Restful Booker request context.
  authenticatedApiContext: async ({ playwright, authenticatedUser }, use) => {
    const context = await playwright.request.newContext({
      baseURL: getApiBaseUrl(),
      extraHTTPHeaders: {
        Accept: "application/json",
        Cookie: `token=${authenticatedUser.token}`,
      },
    });

    try {
      await use(context);
    } finally {
      await context.dispose();
    }
  },

  // Alias the project's default authenticated page. The default page already
  // uses the storage state generated by tests/auth.setup.ts.
  authenticatedPage: async ({ page }, use) => {
    await use(page);
  },

  // Create an isolated browser context with no cookies or local storage.
  unauthenticatedPage: async ({ browser }, use, testInfo) => {
    const projectUse = testInfo.project.use;

    const context = await browser.newContext({
      baseURL: projectUse.baseURL,
      viewport: projectUse.viewport,
      deviceScaleFactor: projectUse.deviceScaleFactor,
      colorScheme: projectUse.colorScheme,
      reducedMotion: projectUse.reducedMotion,
      storageState: {
        cookies: [],
        origins: [],
      },
    });

    try {
      const page = await context.newPage();
      await use(page);
    } finally {
      await context.close();
    }
  },
});

export { expect };
