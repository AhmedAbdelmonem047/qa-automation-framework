import type { APIResponse } from "@playwright/test";
import type { ApiClient, Booking } from "../../utils/api-client";
import {
  CreateBookingResponseSchema,
  type CreateBookingResponseData,
} from "../../utils/schemas/booking.schema";

export interface BookingCreationResult {
  response: APIResponse;
  responseBody: CreateBookingResponseData;
}

export type OnBookingCreated = (bookingId: number) => void;

/**
 * Extract only the resource identifier from an untrusted response body.
 * This deliberately does not validate the rest of the response: callers must
 * register the ID before running the full Zod schema validation.
 */
export function extractCreatedBookingId(body: unknown): number | undefined {
  if (typeof body !== "object" || body === null || !("bookingid" in body)) {
    return undefined;
  }

  const id = body.bookingid;
  return typeof id === "number" && Number.isInteger(id) && id > 0
    ? id
    : undefined;
}

async function readResponseBody(response: APIResponse): Promise<{
  body: unknown;
  text: string;
}> {
  const text = await response.text();

  try {
    return { body: JSON.parse(text) as unknown, text };
  } catch {
    return { body: undefined, text };
  }
}

/**
 * Read a response from a deliberately malformed create request and register
 * any returned booking ID without imposing the normal success schema.
 */
export async function trackCreatedBookingId(
  response: APIResponse,
  onCreated: OnBookingCreated,
): Promise<number | undefined> {
  const { body } = await readResponseBody(response);
  const bookingId = extractCreatedBookingId(body);

  if (bookingId !== undefined) {
    onCreated(bookingId);
  }

  return bookingId;
}

/**
 * Create a booking and register its ID as soon as it can be extracted from
 * the raw response, before checking the HTTP status or validating the full
 * response with Zod. This ensures malformed success responses are cleaned up.
 */
export async function createBooking(
  api: ApiClient,
  booking: Booking,
  onCreated: OnBookingCreated,
): Promise<BookingCreationResult> {
  const response = await api.createBooking(booking);
  const { body, text } = await readResponseBody(response);

  const bookingId = extractCreatedBookingId(body);
  if (bookingId !== undefined) {
    onCreated(bookingId);
  }

  if (!response.ok()) {
    throw new Error(
      `Booking creation failed (${response.status()}): ${text || "<empty response>"}`,
    );
  }

  // If this throws, the ID has already been registered with the test fixture.
  const responseBody = CreateBookingResponseSchema.parse(body);

  return { response, responseBody };
}

export function getBookingId(responseBody: CreateBookingResponseData): number {
  return responseBody.bookingid;
}
