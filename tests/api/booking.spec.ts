import { test, expect } from "../../fixtures";

import { ApiClient, type Booking } from "../../utils/api-client";

import { createBooking, getBookingId } from "../helpers/booking.helper";

import { BookingSchema } from "../../utils/schemas/booking.schema";

test.describe("Restful Booker API - Booking", () => {
  // Track bookings created by each individual test.
  let bookingIdsToCleanup: number[] = [];

  test.beforeEach(() => {
    bookingIdsToCleanup = [];
  });

  // Create a booking and immediately register its ID for cleanup.
  async function createAndTrackBooking(api: ApiClient, booking: Booking) {
    const result = await createBooking(api, booking);

    bookingIdsToCleanup.push(getBookingId(result.responseBody));

    return result;
  }

  // Reusable booking creation for retrieval and update tests.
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

  // Automatically delete test-created bookings after every test.
  test.afterEach(async ({ authenticatedApiContext, authenticatedUser }) => {
    if (bookingIdsToCleanup.length === 0) {
      return;
    }

    const api = new ApiClient(authenticatedApiContext);
    const token = authenticatedUser.token;

    const cleanupFailures: string[] = [];

    // Use a copy to avoid modifying the tracked IDs while iterating.
    const bookingIds = [...new Set(bookingIdsToCleanup)];

    for (const bookingId of bookingIds) {
      try {
        const deleteResponse = await api.deleteBooking(bookingId);

        if (deleteResponse.status() !== 201) {
          cleanupFailures.push(
            `Booking ${bookingId}: deletion returned ${deleteResponse.status()}`,
          );
          continue;
        }

        const verificationResponse = await api.getBooking(bookingId);

        if (verificationResponse.status() !== 404) {
          cleanupFailures.push(
            `Booking ${bookingId}: expected GET 404, received ${verificationResponse.status()}`,
          );
        }
      } catch (error) {
        cleanupFailures.push(
          `Booking ${bookingId}: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }

    bookingIdsToCleanup = [];

    expect(
      cleanupFailures,
      "Booking cleanup failed:\n" + cleanupFailures.join("\n"),
    ).toEqual([]);
  });

  // Health check
  test("Health check returns 201 Created", async ({ apiContext }) => {
    const api = new ApiClient(apiContext);

    const response = await api.healthCheck();

    expect(response.status()).toBe(201);
    expect(await response.text()).toBe("Created");
  });

  // Booking creation
  test("Create booking successfully", async ({ apiContext, testData }) => {
    const api = new ApiClient(apiContext);
    const bookingData = testData.createBooking();

    const { response, responseBody } = await createAndTrackBooking(
      api,
      bookingData,
    );

    expect(response.status()).toBe(200);

    // Verify the returned booking matches the submitted data.
    expect(responseBody.booking).toMatchObject({ ...bookingData });
  });

  // Booking retrieval
  test("Retrieve booking by ID successfully", async ({
    apiContext,
    testData,
  }) => {
    const api = new ApiClient(apiContext);

    const bookingData = testData.createBooking();
    const bookingId = await createTestBooking(api, bookingData);

    const response = await api.getBooking(bookingId);

    expect(response.status()).toBe(200);

    const responseBody = BookingSchema.parse(await response.json());

    expect(responseBody).toMatchObject({ ...bookingData });
  });

  // Authenticated booking update
  test("Update booking successfully with authentication", async ({
    apiContext,
    authenticatedApiContext,
    authenticatedUser,
    testData,
  }) => {
    const api = new ApiClient(apiContext);
    const authenticatedApi = new ApiClient(authenticatedApiContext);

    const originalBooking = testData.createBooking();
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

    // Verify that the update was persisted.
    const verificationResponse = await api.getBooking(bookingId);

    expect(verificationResponse.status()).toBe(200);

    const verificationBody = BookingSchema.parse(
      await verificationResponse.json(),
    );

    expect(verificationBody).toMatchObject({ ...updatedBooking });
  });

  // Booking deletion
  test("Delete booking successfully with authentication", async ({
    apiContext,
    authenticatedApiContext,
    authenticatedUser,
    testData,
  }) => {
    const api = new ApiClient(apiContext);
    const authenticatedApi = new ApiClient(authenticatedApiContext);

    // Arrange: Create a booking.
    const bookingData = testData.createBooking();
    const bookingId = await createTestBooking(api, bookingData);

    // Act: Delete the booking.
    const deleteResponse = await authenticatedApi.deleteBooking(bookingId);

    // Assert: Successful deletion.
    expect(deleteResponse.status()).toBe(201);

    // Verify that the booking no longer exists.
    const verificationResponse = await api.getBooking(bookingId);

    expect(verificationResponse.status()).toBe(404);

    // Remove from cleanup tracking only after successful verification.
    bookingIdsToCleanup = bookingIdsToCleanup.filter((id) => id !== bookingId);
  });

  // Negative scenarios
  test.describe("Negative scenarios", () => {
    test("Reject booking creation when a required field is missing", async ({
      apiContext,
      testData,
    }) => {
      test.fail(true, "Known API validation limitation");

      const incompleteBooking = testData.createBookingMissingLastName();

      const response = await apiContext.post("/booking", {
        data: incompleteBooking,
      });

      // Prevent orphaned data if the API unexpectedly accepts the request.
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
      testData,
    }) => {
      test.fail(true, "Known API validation limitation");

      const invalidBooking = testData.createBookingWithInvalidTotalPrice();

      const response = await apiContext.post("/booking", {
        data: invalidBooking,
      });

      // Track the booking if invalid data is unexpectedly accepted.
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
      testData,
    }) => {
      const api = new ApiClient(apiContext);

      // Arrange: Create and track a valid booking.
      const bookingData = testData.createBooking();
      const bookingId = await createTestBooking(api, bookingData);

      // Act: Attempt update without authentication.
      const response = await apiContext.put(`/booking/${bookingId}`, {
        data: {
          ...bookingData,
          firstname: "Unauthorized",
        },
      });

      // Assert: Request should be rejected.
      expect(response.status()).toBe(403);

      // Verify the original booking remains completely unchanged.
      const verificationResponse = await api.getBooking(bookingId);

      expect(verificationResponse.status()).toBe(200);

      const verificationBody = BookingSchema.parse(
        await verificationResponse.json(),
      );

      expect(verificationBody).toMatchObject({ ...bookingData });
    });

    test("Reject booking deletion with an invalid token", async ({
      apiContext,
      testData,
    }) => {
      const api = new ApiClient(apiContext);

      // Arrange: Create and track a valid booking.
      const bookingData = testData.createBooking();
      const bookingId = await createTestBooking(api, bookingData);

      // Act: Attempt deletion with an invalid authentication token.
      const response = await apiContext.delete(`/booking/${bookingId}`, {
        headers: {
          Cookie: "token=invalid-token",
        },
      });

      // Assert: Request should be rejected.
      expect(response.status()).toBe(403);

      // Verify the booking still exists and remains unchanged.
      const verificationResponse = await api.getBooking(bookingId);

      expect(verificationResponse.status()).toBe(200);

      const verificationBody = BookingSchema.parse(
        await verificationResponse.json(),
      );

      expect(verificationBody).toMatchObject({ ...bookingData });
    });
  });
});
