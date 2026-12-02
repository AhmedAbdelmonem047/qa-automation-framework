import { test, expect } from "../../fixtures";
import { ApiClient, type Booking } from "../../utils/api-client";
import {
  createBookingData,
  createBookingMissingLastName,
  createBookingWithInvalidTotalPrice,
} from "../../test-data/booking-data";
import { createApiToken, getApiBaseUrl } from "../../utils/api-auth";
import { createBooking, getBookingId } from "../helpers/booking.helper";
import { BookingSchema } from "../../utils/schemas/booking.schema";
import type { APIRequestContext } from "@playwright/test";

test.describe(
  "Restful Booker API - Booking",
  { tag: ["@api", "@regression"] },
  () => {
    // The API project is configured with one worker, so this per-test list is
    // not shared by concurrently executing API tests.
    let bookingIdsToCleanup: number[] = [];

    test.beforeEach(() => {
      bookingIdsToCleanup = [];
    });

    async function createAndTrackBooking(api: ApiClient, booking: Booking) {
      const result = await createBooking(api, booking);
      bookingIdsToCleanup.push(getBookingId(result.responseBody));
      return result;
    }

    async function createTestBooking(
      api: ApiClient,
      booking: Booking,
    ): Promise<number> {
      const { response, responseBody } = await createAndTrackBooking(
        api,
        booking,
      );
      expect(response.status()).toBe(200);
      return responseBody.bookingid;
    }

    function extractCreatedBookingId(body: unknown): number | undefined {
      if (typeof body !== "object" || body === null || !("bookingid" in body)) {
        return undefined;
      }

      const id = body.bookingid;
      return typeof id === "number" && Number.isInteger(id) && id > 0
        ? id
        : undefined;
    }

    // Authenticate only when this test actually created records requiring cleanup.
    test.afterEach(async ({ apiContext, playwright }) => {
      const bookingIds = [...new Set(bookingIdsToCleanup)];
      if (bookingIds.length === 0) {
        return;
      }

      const cleanupFailures: string[] = [];
      let cleanupContext: APIRequestContext | undefined;

      try {
        const username = process.env.API_USERNAME;
        const password = process.env.API_PASSWORD;

        if (!username || !password) {
          throw new Error(
            "API_USERNAME or API_PASSWORD is missing; created bookings could not be cleaned up.",
          );
        }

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
            const deleteResponse = await cleanupApi.deleteBooking(bookingId);

            if (deleteResponse.status() !== 201) {
              cleanupFailures.push(
                `Booking ${bookingId}: deletion returned ${deleteResponse.status()}`,
              );
              continue;
            }

            const verificationResponse = await cleanupApi.getBooking(bookingId);
            if (verificationResponse.status() !== 404) {
              cleanupFailures.push(
                `Booking ${bookingId}: expected GET 404, received ${verificationResponse.status()}`,
              );
            }
          } catch (error) {
            cleanupFailures.push(
              `Booking ${bookingId}: ${error instanceof Error ? error.message : String(error)}`,
            );
          }
        }
      } catch (error) {
        cleanupFailures.push(
          `Booking cleanup setup failed: ${error instanceof Error ? error.message : String(error)}`,
        );
      } finally {
        bookingIdsToCleanup = [];
        await cleanupContext?.dispose();
      }

      expect(
        cleanupFailures,
        `Booking cleanup failed:\n${cleanupFailures.join("\n")}`,
      ).toEqual([]);
    });

    test(
      "Health check returns 201 Created",
      { tag: "@smoke" },
      async ({ apiContext }) => {
        const response = await new ApiClient(apiContext).healthCheck();
        expect(response.status()).toBe(201);
        expect(await response.text()).toBe("Created");
      },
    );

    test(
      "Create booking successfully",
      { tag: "@smoke" },
      async ({ apiContext }) => {
        const api = new ApiClient(apiContext);
        const bookingData = createBookingData();
        const { response, responseBody } = await createAndTrackBooking(
          api,
          bookingData,
        );

        expect(response.status()).toBe(200);
        expect(responseBody.booking).toMatchObject(bookingData);
      },
    );

    test("Retrieve booking by ID successfully", async ({ apiContext }) => {
      const api = new ApiClient(apiContext);
      const bookingData = createBookingData();
      const bookingId = await createTestBooking(api, bookingData);

      const response = await api.getBooking(bookingId);
      expect(response.status()).toBe(200);

      const responseBody = BookingSchema.parse(await response.json());
      expect(responseBody).toMatchObject(bookingData);
    });

    test("Update booking successfully with authentication", async ({
      apiContext,
      authenticatedApiContext,
    }) => {
      const api = new ApiClient(apiContext);
      const authenticatedApi = new ApiClient(authenticatedApiContext);
      const originalBooking = createBookingData();
      const bookingId = await createTestBooking(api, originalBooking);

      const updatedBooking: Booking = {
        ...originalBooking,
        firstname: "Ahmed Updated",
        lastname: "QA Updated",
        totalprice: 250,
        depositpaid: false,
        bookingdates: {
          checkin: originalBooking.bookingdates.checkin,
          checkout: "2026-12-16",
        },
        additionalneeds: "Late checkout",
      };

      const updateResponse = await authenticatedApi.updateBooking(
        bookingId,
        updatedBooking,
      );
      expect(updateResponse.status()).toBe(200);

      const updateBody = BookingSchema.parse(await updateResponse.json());
      expect(updateBody).toMatchObject({ ...updatedBooking });

      const verificationResponse = await api.getBooking(bookingId);
      expect(verificationResponse.status()).toBe(200);

      const verificationBody = BookingSchema.parse(
        await verificationResponse.json(),
      );
      expect(verificationBody).toMatchObject({ ...updatedBooking });
    });

    test("Delete booking successfully with authentication", async ({
      apiContext,
      authenticatedApiContext,
    }) => {
      const api = new ApiClient(apiContext);
      const authenticatedApi = new ApiClient(authenticatedApiContext);
      const bookingData = createBookingData();
      const bookingId = await createTestBooking(api, bookingData);

      const deleteResponse = await authenticatedApi.deleteBooking(bookingId);
      expect(deleteResponse.status()).toBe(201);

      const verificationResponse = await api.getBooking(bookingId);
      expect(verificationResponse.status()).toBe(404);

      bookingIdsToCleanup = bookingIdsToCleanup.filter(
        (id) => id !== bookingId,
      );
    });

    test.describe("Negative scenarios", () => {
      test("Reject booking creation when a required field is missing", async ({
        apiContext,
      }) => {
        test.fail(true, "Known API validation limitation");

        const incompleteBooking = createBookingMissingLastName();
        const response = await apiContext.post("/booking", {
          data: incompleteBooking,
        });

        if (response.ok()) {
          const body: unknown = await response.json();
          const bookingId = extractCreatedBookingId(body);
          if (bookingId !== undefined) {
            bookingIdsToCleanup.push(bookingId);
          }
        }

        expect(response.status()).toBe(400);
      });

      test("Reject booking creation with an invalid data type", async ({
        apiContext,
      }) => {
        test.fail(true, "Known API validation limitation");

        const invalidBooking = createBookingWithInvalidTotalPrice();
        const response = await apiContext.post("/booking", {
          data: invalidBooking,
        });

        if (response.ok()) {
          const body: unknown = await response.json();
          const bookingId = extractCreatedBookingId(body);
          if (bookingId !== undefined) {
            bookingIdsToCleanup.push(bookingId);
          }
        }

        expect(response.status()).toBe(400);
      });

      test("Reject booking update without authentication", async ({
        apiContext,
      }) => {
        const api = new ApiClient(apiContext);
        const bookingData = createBookingData();
        const bookingId = await createTestBooking(api, bookingData);

        const response = await apiContext.put(`/booking/${bookingId}`, {
          data: {
            ...bookingData,
            firstname: "Unauthorized",
          },
        });
        expect(response.status()).toBe(403);

        const verificationResponse = await api.getBooking(bookingId);
        expect(verificationResponse.status()).toBe(200);

        const verificationBody = BookingSchema.parse(
          await verificationResponse.json(),
        );
        expect(verificationBody).toMatchObject(bookingData);
      });

      test("Reject booking deletion with an invalid token", async ({
        apiContext,
      }) => {
        const api = new ApiClient(apiContext);
        const bookingData = createBookingData();
        const bookingId = await createTestBooking(api, bookingData);

        const response = await apiContext.delete(`/booking/${bookingId}`, {
          headers: {
            Cookie: "token=invalid-token",
          },
        });
        expect(response.status()).toBe(403);

        const verificationResponse = await api.getBooking(bookingId);
        expect(verificationResponse.status()).toBe(200);

        const verificationBody = BookingSchema.parse(
          await verificationResponse.json(),
        );
        expect(verificationBody).toMatchObject(bookingData);
      });
    });
  },
);
