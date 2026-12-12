import type { Day } from "@/lib/dates";
import { getJson } from "./client";
import type { components, operations } from "./schema";

type Schemas = components["schemas"];
export type ListingCardData = Schemas["ListingCard"];
export type Photo = Schemas["PhotoInfo"];
export type ListingPage = Schemas["ListingPage"];
export type ListingDetail = Schemas["ListingDetail"];
export type Review = Schemas["ReviewInfo"];
export type ReviewPage = Schemas["ReviewPage"];
export type Price = Schemas["Price"];

/** The filters the API understands, taken from its own definition. */
export type ListingQuery = NonNullable<
  operations["get_listings_api_listings_get"]["parameters"]["query"]
>;

export const getListings = (query: ListingQuery) => getJson<ListingPage>("/api/listings", query);

export const getListing = (id: number) => getJson<ListingDetail>(`/api/listings/${id}`);

export const getReviews = (id: number, pageSize: number) =>
  getJson<ReviewPage>(`/api/listings/${id}/reviews`, { page_size: pageSize });

export const getBookedNights = (id: number) => getJson<Day[]>(`/api/listings/${id}/booked-nights`);

export const getQuote = (id: number, checkIn: Day, checkOut: Day) =>
  getJson<Price>(`/api/listings/${id}/quote`, { check_in: checkIn, check_out: checkOut });
