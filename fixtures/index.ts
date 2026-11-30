import { test as base, expect, type APIRequestContext } from "@playwright/test";

import {
  createBookingData,
  createBookingMissingLastName,
  createBookingWithInvalidTotalPrice,
  type BookingData,
  type BookingOverrides,
  type BookingWithoutLastName,
  type BookingWithInvalidTotalPrice,
} from "./booking-data";

import {
  createCheckoutData,
  checkoutValidationCases,
  type CheckoutData,
  type CheckoutOverrides,
} from "./checkout-data";

type AuthenticatedUser = {
  username: string;
  token: string;
};

type ReusableTestData = {
  createBooking: (overrides?: BookingOverrides) => BookingData;

  createBookingMissingLastName: () => BookingWithoutLastName;

  createBookingWithInvalidTotalPrice: () => BookingWithInvalidTotalPrice;

  createCheckout: (overrides?: CheckoutOverrides) => CheckoutData;

  checkoutValidationCases: typeof checkoutValidationCases;
};

type CustomFixtures = {
  apiContext: APIRequestContext;
  authenticatedUser: AuthenticatedUser;
  authenticatedApiContext: APIRequestContext;
  testData: ReusableTestData;
};

function getApiBaseUrl(): string {
  const baseURL = process.env.API_BASE_URL;

  if (!baseURL) {
    throw new Error("API_BASE_URL is not defined in the environment.");
  }

  return baseURL;
}

export const test = base.extend<CustomFixtures>({
  // 1. Unauthenticated API context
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

  // 2. Authenticate and provide the authenticated user
  authenticatedUser: async ({ apiContext }, use) => {
    const username = process.env.API_USERNAME;
    const password = process.env.API_PASSWORD;

    if (!username || !password) {
      throw new Error(
        "API_USERNAME or API_PASSWORD is missing from the environment.",
      );
    }

    const response = await apiContext.post("/auth", {
      data: {
        username,
        password,
      },
    });

    if (!response.ok()) {
      throw new Error(
        `API authentication failed (${response.status()}): ${await response.text()}`,
      );
    }

    const responseBody = (await response.json()) as {
      token?: string;
    };

    if (!responseBody.token) {
      throw new Error("Authentication response did not contain a token.");
    }

    await use({
      username,
      token: responseBody.token,
    });
  },

  // 3. Authenticated API context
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

  // 4. Reusable test data
  testData: async ({}, use) => {
    await use({
      createBooking: createBookingData,
      createBookingMissingLastName,
      createBookingWithInvalidTotalPrice,
      createCheckout: createCheckoutData,
      checkoutValidationCases,
    });
  },
});

export { expect };
