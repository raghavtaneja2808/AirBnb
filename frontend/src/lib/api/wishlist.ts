// The homes the logged-in user saved with a heart.

import { getJson, sendJson } from "./client";
import type { ListingCardData } from "./types";

/** Saved homes as cards, newest heart first. */
export function getWishlist() {
  return getJson<ListingCardData[]>("/api/wishlist");
}

/** Saving a home that is already saved is fine. */
export function saveHome(listingId: number) {
  return sendJson<null>("PUT", `/api/wishlist/${listingId}`);
}

/** Removing a home that isn't saved is fine too. */
export function removeHome(listingId: number) {
  return sendJson<null>("DELETE", `/api/wishlist/${listingId}`);
}
