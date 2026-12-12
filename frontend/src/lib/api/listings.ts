// Every question the website asks the backend about homes.

import type { Day } from "@/lib/dates";
import { addFilters, NO_FILTERS, type Filters } from "@/lib/filters";
import { getJson } from "./client";
import type { Amenity, ListingDetail, ListingPage, Price, ReviewPage } from "./types";

/** Which homes to list. Everything is optional. */
type ListingQuery = {
  location?: string;
  guests?: number;
  check_in?: Day | null;
  check_out?: Day | null;
  page?: number;
  page_size?: number;
};

/** One page of homes. `filters` are the choices in the Filters pop-up, such as price and amenities. */
export function getListings(query: ListingQuery, filters: Filters = NO_FILTERS) {
  // { location: "Goa", page: 1 } becomes "location=Goa&page=1". Empty fields are left out.
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value) params.set(name, String(value));
  }
  addFilters(params, filters);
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
