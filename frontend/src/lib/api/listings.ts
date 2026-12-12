// Every question the website asks the backend about homes.

import type { Day } from "@/lib/dates";
import { getJson } from "./client";
import type { Amenity, ListingDetail, ListingPage, Price, ReviewPage } from "./types";

/** Which homes to list. Everything is optional. */
type Filters = {
  location?: string;
  guests?: number;
  check_in?: Day | null;
  check_out?: Day | null;
  page?: number;
  page_size?: number;
};

export function getListings(filters: Filters) {
  // { location: "Goa", page: 1 } becomes "location=Goa&page=1". Empty filters are left out.
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(filters)) {
    if (value) params.set(name, String(value));
  }
  return getJson<ListingPage>(`/api/listings?${params}`);
}

export function getListing(id: number) {
  return getJson<ListingDetail>(`/api/listings/${id}`);
}

export function getReviews(id: number, pageSize: number) {
  return getJson<ReviewPage>(`/api/listings/${id}/reviews?page_size=${pageSize}`);
}

/** The nights that are already taken. */
export function getBookedNights(id: number) {
  return getJson<Day[]>(`/api/listings/${id}/booked-nights`);
}

/** What these dates cost, or an error if they can't be booked. */
export function getQuote(id: number, checkIn: Day, checkOut: Day) {
  return getJson<Price>(`/api/listings/${id}/quote?check_in=${checkIn}&check_out=${checkOut}`);
}

/** Every amenity a home can have. */
export function getAmenities() {
  return getJson<Amenity[]>("/api/amenities");
}
