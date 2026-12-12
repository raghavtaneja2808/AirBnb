// Booking a home, and the guest's own trips.

import type { Day } from "@/lib/dates";
import { getJson, sendJson } from "./client";
import type { Trip } from "./types";

type BookingRequest = {
  listing_id: number;
  check_in: Day;
  check_out: Day;
  guest_count: number;
  expected_total: number; // the total on screen. The backend refuses if the price has changed
  request_key: string; // the same for every try, so a double click can't book twice
};

export function createBooking(request: BookingRequest) {
  return sendJson<{ id: number }>("POST", "/api/bookings", request);
}

export function getTrips() {
  return getJson<Trip[]>("/api/bookings");
}

export function getTrip(id: string) {
  return getJson<Trip>(`/api/bookings/${id}`);
}

export function cancelTrip(id: number) {
  return sendJson<null>("POST", `/api/bookings/${id}/cancel`);
}
