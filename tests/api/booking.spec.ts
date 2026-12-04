import { test, expect, type BookingCleanup } from "../../fixtures";
import { ApiClient, type Booking } from "../../utils/api-client";
import {
  createBookingData,
  createBookingMissingLastName,
  createBookingWithInvalidTotalPrice,
} from "../../test-data/booking-data";
import {
  createBooking,
  getBookingId,
  trackCreatedBookingId,
} from "../helpers/booking.helper";
import { BookingSchema } from "../../utils/schemas/booking.schema";

async function createAndTrackBooking(
  api: ApiClient,
  booking: Booking,
  bookingCleanup: BookingCleanup,
) {
  // createBooking registers the raw booking ID before full Zod validation.
  return createBooking(api, booking, bookingCleanup.track);
}

async function createTestBooking(
  api: ApiClient,
  booking: Booking,
  bookingCleanup: BookingCleanup,
): Promise<number> {
  const { response, responseBody } = await createAndTrackBooking(
    api,
    booking,
    bookingCleanup,
  );
  expect(response.status()).toBe(200);
  return getBookingId(responseBody);
}

test.describe(
  "Restful Booker API - Booking",
  { tag: ["@api", "@regression"] },
  () => {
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
      async ({ apiContext, bookingCleanup }) => {
        const api = new ApiClient(apiContext);
        const bookingData = createBookingData();
        const { response, responseBody } = await createAndTrackBooking(
          api,
          bookingData,
          bookingCleanup,
        );

        expect(response.status()).toBe(200);
        expect(responseBody.booking).toMatchObject(bookingData);
      },
    );

    test("Retrieve booking by ID successfully", async ({
      apiContext,
      bookingCleanup,
    }) => {
      const api = new ApiClient(apiContext);
      const bookingData = createBookingData();
      const bookingId = await createTestBooking(
        api,
        bookingData,
        bookingCleanup,
      );

      const response = await api.getBooking(bookingId);
      expect(response.status()).toBe(200);

      const responseBody = BookingSchema.parse(await response.json());
      expect(responseBody).toMatchObject(bookingData);
    });

    test("Update booking successfully with authentication", async ({
      apiContext,
      authenticatedApiContext,
      bookingCleanup,
    }) => {
      const api = new ApiClient(apiContext);
      const authenticatedApi = new ApiClient(authenticatedApiContext);
      const originalBooking = createBookingData();
      const bookingId = await createTestBooking(
        api,
        originalBooking,
        bookingCleanup,
      );

      const updatedBooking: Booking = {
        ...originalBooking,
        firstname: "Ahmed Updated",
        lastname: "QA Updated",
        totalprice: 250,
        depositpaid: false,
        bookingdates: {
          checkin: originalBooking.bookingdates.checkin,
          checkout: "2030-01-12",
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
      bookingCleanup,
    }) => {
      const api = new ApiClient(apiContext);
      const authenticatedApi = new ApiClient(authenticatedApiContext);
      const bookingData = createBookingData();
      const bookingId = await createTestBooking(
        api,
        bookingData,
        bookingCleanup,
      );

      const deleteResponse = await authenticatedApi.deleteBooking(bookingId);
      expect(deleteResponse.status()).toBe(201);

      const verificationResponse = await api.getBooking(bookingId);
      expect(verificationResponse.status()).toBe(404);

      // Relinquish cleanup ownership only after deletion is verified.
      bookingCleanup.forget(bookingId);
    });

    test.describe("Negative scenarios", () => {
      test("Reject booking creation when a required field is missing", async ({
        apiContext,
        bookingCleanup,
      }) => {
        test.fail(true, "Known API validation limitation");

        const incompleteBooking = createBookingMissingLastName();
        const response = await apiContext.post("/booking", {
          data: incompleteBooking,
        });

        // The practice API may unexpectedly accept malformed input. Capture
        // any returned ID before asserting the expected validation response.
        await trackCreatedBookingId(response, bookingCleanup.track);
        expect(response.status()).toBe(400);
      });

      test("Reject booking creation with an invalid data type", async ({
        apiContext,
        bookingCleanup,
      }) => {
        test.fail(true, "Known API validation limitation");

        const invalidBooking = createBookingWithInvalidTotalPrice();
        const response = await apiContext.post("/booking", {
          data: invalidBooking,
        });

        await trackCreatedBookingId(response, bookingCleanup.track);
        expect(response.status()).toBe(400);
      });

      test("Reject booking update without authentication", async ({
        apiContext,
        bookingCleanup,
      }) => {
        const api = new ApiClient(apiContext);
        const bookingData = createBookingData();
        const bookingId = await createTestBooking(
          api,
          bookingData,
          bookingCleanup,
        );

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
        bookingCleanup,
      }) => {
        const api = new ApiClient(apiContext);
        const bookingData = createBookingData();
        const bookingId = await createTestBooking(
          api,
          bookingData,
          bookingCleanup,
        );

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
