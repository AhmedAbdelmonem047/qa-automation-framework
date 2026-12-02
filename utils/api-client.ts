import type { APIRequestContext, APIResponse } from "@playwright/test";

export interface BookingDates {
  checkin: string;
  checkout: string;
}

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds?: string;
}

export type BookingPatch = Partial<Omit<Booking, "bookingdates">> & {
  bookingdates?: Partial<BookingDates>;
};

export interface CreateBookingResponse {
  bookingid: number;
  booking: Booking;
}

export interface AuthCredentials {
  username: string;
  password: string;
}

export class ApiClient {
  constructor(private readonly request: APIRequestContext) {}

  async healthCheck(): Promise<APIResponse> {
    return this.request.get("/ping");
  }

  async getBookingIds(): Promise<APIResponse> {
    return this.request.get("/booking");
  }

  async createBooking(booking: Booking): Promise<APIResponse> {
    return this.request.post("/booking", {
      data: { ...booking },
      headers: { Accept: "application/json" },
    });
  }

  async getBooking(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`, {
      headers: { Accept: "application/json" },
    });
  }

  async createToken(credentials: AuthCredentials): Promise<APIResponse> {
    return this.request.post("/auth", {
      data: { ...credentials },
      headers: { Accept: "application/json" },
    });
  }

  async updateBooking(id: number, booking: Booking): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, {
      data: { ...booking },
      headers: { Accept: "application/json" },
    });
  }

  async partialUpdateBooking(
    id: number,
    booking: BookingPatch,
  ): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, {
      data: { ...booking },
      headers: { Accept: "application/json" },
    });
  }

  async deleteBooking(id: number): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`);
  }
}
