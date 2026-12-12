// What the backend sends us. The same shapes are in backend/app/schemas/, so change both together.
// Prices are in paise. Times such as created_at arrive as text.

import type { Day } from "@/lib/dates";

/** The person who is logged in. */
export type Account = { id: number; name: string; email: string; is_host: boolean };

export type Photo = { id: number; url: string };

export type Amenity = { slug: string; label: string };

/** What both a card and the full page show. */
type ListingSummary = {
  id: number;
  title: string;
  property_type: string;
  city: string;
  state: string;
  nightly_price: number;
  rating: number | null; // null until the first review
  rating_count: number;
  is_guest_favourite: boolean;
  photos: Photo[];
};

/** One home in a list. */
export type ListingCardData = ListingSummary & {
  check_in: Day | null;
  check_out: Day | null;
  stay_price: number | null; // the total for those dates
};

export type ListingPage = {
  items: ListingCardData[];
  total: number;
  page: number;
  pages: number;
};

export type Host = {
  id: number;
  name: string;
  bio: string;
  joined_at: string;
  rating: number | null;
  rating_count: number;
  is_superhost: boolean;
};

/** Everything on the page of one home. */
export type ListingDetail = ListingSummary & {
  description: string;
  room_type: string;
  lat: number;
  lng: number;
  max_guests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  star_counts: number[]; // how many 1, 2, 3, 4 and 5 star reviews
  amenities: Amenity[];
  host: Host;
};

export type Review = {
  id: number;
  guest_name: string;
  guest_joined_at: string;
  rating: number;
  body: string;
  created_at: string;
};

export type ReviewPage = {
  items: Review[];
  total: number;
  page: number;
  pages: number;
};

export type Price = {
  nights: number;
  nightly_price: number;
  cleaning_fee: number;
  service_fee: number;
  total_price: number;
};

/** Everything a host fills in about a home. */
export type HomeForm = {
  property_type: string;
  room_type: string; // "entire_home" or "private_room"
  city: string;
  state: string;
  lat: number;
  lng: number;
  max_guests: number;
  bedrooms: number;
  beds: number;
  bathrooms: number;
  amenities: string[]; // slugs, such as "wifi"
  photos: string[]; // links. The first one is the cover
  title: string;
  description: string;
  nightly_price: number;
  cleaning_fee: number;
  is_listed: boolean;
};

/** One of the host's own homes, in a list. */
export type HostListing = {
  id: number;
  title: string;
  property_type: string;
  city: string;
  state: string;
  photo: string;
  is_listed: boolean;
};

/** A booking, as the host sees it. */
export type Reservation = {
  id: number;
  listing_title: string;
  photo: string;
  guest_name: string;
  guest_count: number;
  check_in: Day;
  check_out: Day;
  nights: number;
  payout: number; // what the host earns
  booked_at: string;
  is_cancelled: boolean;
};

/** A booking, as the guest sees it. */
export type Trip = {
  id: number;
  listing_id: number;
  listing_title: string;
  property_type: string;
  city: string;
  state: string;
  photo: string;
  lat: number; // the exact place. The public page of a home only shows the area
  lng: number;
  host_name: string;
  check_in: Day;
  check_out: Day;
  guest_count: number;
  nights: number;
  nightly_price: number;
  cleaning_fee: number;
  service_fee: number;
  total_price: number;
  booked_at: string;
  is_cancelled: boolean;
  is_listed: boolean; // false when the host hid or removed the home
};
