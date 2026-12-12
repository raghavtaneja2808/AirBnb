// The choices in the Filters pop-up, and how they are kept in the URL next to the search.
// The URL uses the same names as the API, such as ?min_price=100000&amenities=wifi&amenities=pool.

import { PROPERTY_TYPES } from "./property-types.ts";

export type RoomType = "entire_home" | "private_room";

/** Prices are per night, in paise. null and [] mean "any". */
export type Filters = {
  minPrice: number | null;
  maxPrice: number | null;
  roomType: RoomType | null;
  propertyTypes: string[]; // any one of them is enough
  amenities: string[]; // slugs, such as "wifi". A home needs all of them
};

export const NO_FILTERS: Filters = {
  minPrice: null,
  maxPrice: null,
  roomType: null,
  propertyTypes: [],
  amenities: [],
};

// The API refuses longer lists.
const MAX_CHOICES = 20;

/** Read the filters from the URL. Anything invalid is ignored: people edit URLs and open old links. */
export function parseFilters(params: URLSearchParams): Filters {
  const roomType = params.get("room_type");
  const knownTypes = PROPERTY_TYPES.map((type) => type.name);
  return {
    minPrice: readPrice(params.get("min_price")),
    maxPrice: readPrice(params.get("max_price")),
    roomType: roomType === "entire_home" || roomType === "private_room" ? roomType : null,
    propertyTypes: readList(params, "property_type").filter((name) => knownTypes.includes(name)),
    amenities: readList(params, "amenities"),
  };
}

/** "250000" becomes 250000. Anything that isn't a whole number of 0 or more becomes null. */
function readPrice(text: string | null): number | null {
  if (!text) return null; // Number("") would be 0
  const price = Number(text);
  if (!Number.isSafeInteger(price) || price < 0) return null;
  return price;
}

/** Every value of a repeated parameter, without empty ones or repeats. */
function readList(params: URLSearchParams, name: string): string[] {
  const values = params.getAll(name).filter((value) => value !== "");
  return [...new Set(values)].slice(0, MAX_CHOICES);
}

/** The opposite of parseFilters: add the chosen filters to the URL parameters. */
export function addFilters(params: URLSearchParams, filters: Filters): void {
  const { minPrice, maxPrice } = filters;
  if (minPrice !== null) params.set("min_price", String(minPrice));
  // No home costs at least 5,000 and at most 2,000, so a maximum below the minimum is left out.
  if (maxPrice !== null && (minPrice === null || maxPrice >= minPrice)) {
    params.set("max_price", String(maxPrice));
  }
  if (filters.roomType) params.set("room_type", filters.roomType);
  for (const name of filters.propertyTypes) params.append("property_type", name);
  for (const slug of filters.amenities) params.append("amenities", slug);
}

/** How many filters are chosen, for the badge on the Filters button. The price range counts once. */
export function countFilters(filters: Filters): number {
  let count = filters.propertyTypes.length + filters.amenities.length;
  if (filters.minPrice !== null || filters.maxPrice !== null) count += 1;
  if (filters.roomType) count += 1;
  return count;
}

/** Add a value to a list, or take it out if it's already there. Used by the chips and tiles. */
export function toggle(list: string[], value: string): string[] {
  if (list.includes(value)) return list.filter((item) => item !== value);
  return [...list, value];
}
