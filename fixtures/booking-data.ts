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

// Default valid booking data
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

// Factory for valid booking data with optional overrides
export function createBookingData(
  overrides: BookingOverrides = {},
): BookingData {
  const { bookingdates, ...otherOverrides } = overrides;

  return {
    ...defaultBooking,
    ...otherOverrides,
    bookingdates: {
      ...defaultBooking.bookingdates,
      ...bookingdates,
    },
  };
}

// Factory for a booking with a missing required lastname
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

// Factory for a booking with an invalid totalprice type
export function createBookingWithInvalidTotalPrice(): BookingWithInvalidTotalPrice {
  return {
    ...createBookingData(),
    totalprice: "not-a-number",
  };
}
