import { randomUUID } from "node:crypto";

export type BookingData = {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: {
    checkin: string;
    checkout: string;
  };
  additionalneeds: string;
};

export type BookingOverrides = Omit<Partial<BookingData>, "bookingdates"> & {
  bookingdates?: Partial<BookingData["bookingdates"]>;
};

export type BookingWithoutLastName = Omit<BookingData, "lastname">;

export type BookingWithInvalidTotalPrice = Omit<BookingData, "totalprice"> & {
  totalprice: string;
};

const defaultBooking: BookingData = {
  firstname: "John",
  lastname: "Doe",
  totalprice: 150,
  depositpaid: true,
  bookingdates: {
    checkin: "2030-01-01",
    checkout: "2030-01-05",
  },
  additionalneeds: "Breakfast",
};

export function createBookingData(
  overrides: BookingOverrides = {},
): BookingData {
  const uniqueId = randomUUID().slice(0, 8);
  const { bookingdates, ...otherOverrides } = overrides;

  return {
    ...defaultBooking,
    firstname: `QA-${uniqueId}`,
    lastname: `User-${uniqueId}`,
    additionalneeds: `Test-${uniqueId}`,
    ...otherOverrides,
    bookingdates: {
      ...defaultBooking.bookingdates,
      ...bookingdates,
    },
  };
}

export function createBookingMissingLastName(): BookingWithoutLastName {
  const booking = createBookingData();

  return {
    firstname: booking.firstname,
    totalprice: booking.totalprice,
    depositpaid: booking.depositpaid,
    bookingdates: booking.bookingdates,
    additionalneeds: booking.additionalneeds,
  };
}

export function createBookingWithInvalidTotalPrice(): BookingWithInvalidTotalPrice {
  return {
    ...createBookingData(),
    totalprice: "not-a-number",
  };
}
