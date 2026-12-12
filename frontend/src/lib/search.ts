import { isDay, todayInIndia } from "./dates.ts";
import { plural } from "./format.ts";
import { canCheckIn, canCheckOut, type Stay } from "./stay-rules.ts";

export type Guests = { adults: number; children: number; infants: number; pets: number };
export type Search = Stay & { location: string; guests: Guests };

export const MAX_GUESTS = 16;
export const NO_GUESTS: Guests = { adults: 0, children: 0, infants: 0, pets: 0 };

/**
 * Next.js gives a page its URL parameters as an object. A repeated one, such as
 * ?amenities=wifi&amenities=pool, arrives as a list, and we keep every value.
 */
export function toUrlParams(query: Record<string, string | string[] | undefined>): URLSearchParams {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (typeof value === "string") params.append(name, value);
    if (Array.isArray(value)) {
      for (const item of value) params.append(name, item);
    }
  }
  return params;
}

/** Read a search from the URL. Anything invalid is ignored: people edit URLs and open old links. */
export function parseSearch(params: URLSearchParams): Search {
  const checkIn = params.get("check_in") ?? "";
  const checkOut = params.get("check_out") ?? "";
  const hasDates =
    isDay(checkIn) &&
    isDay(checkOut) &&
    canCheckIn(checkIn, todayInIndia()) &&
    canCheckOut(checkOut, checkIn);

  return {
    location: params.get("location") ?? "",
    checkIn: hasDates ? checkIn : null,
    checkOut: hasDates ? checkOut : null,
    guests: {
      adults: readCount(params.get("adults")),
      children: readCount(params.get("children")),
      infants: readCount(params.get("infants")),
      pets: readCount(params.get("pets")),
    },
  };
}

/** "2" becomes 2. Anything that isn't a whole number above zero becomes 0. */
function readCount(text: string | null): number {
  const count = Number(text);
  if (!Number.isInteger(count) || count < 1) return 0;
  return Math.min(count, MAX_GUESTS);
}

/** The opposite of parseSearch. Empty fields are left out to keep URLs short. */
export function searchParams(search: Search): URLSearchParams {
  const params = new URLSearchParams();
  if (search.location) params.set("location", search.location);
  if (search.checkIn && search.checkOut) {
    params.set("check_in", search.checkIn);
    params.set("check_out", search.checkOut);
  }
  for (const [name, count] of Object.entries(search.guests)) {
    if (count > 0) params.set(name, String(count));
  }
  return params;
}

/** Infants and pets don't count towards the number of guests a home allows. */
export function guestCount(guests: Guests): number {
  return guests.adults + guests.children;
}

/** Change a search to suit one home: at least one adult, no more people than fit, no unwanted pets. */
export function fitGuests(guests: Guests, maxGuests: number, petsAllowed: boolean): Guests {
  const adults = Math.min(Math.max(guests.adults, 1), maxGuests);
  const children = Math.min(guests.children, maxGuests - adults);
  return { ...guests, adults, children, pets: petsAllowed ? guests.pets : 0 };
}

/** "2 guests, 1 infant", or nothing at all if nobody was chosen. */
export function describeGuests(guests: Guests): string {
  const parts: string[] = [];
  if (guestCount(guests) > 0) parts.push(plural(guestCount(guests), "guest"));
  if (guests.infants > 0) parts.push(plural(guests.infants, "infant"));
  if (guests.pets > 0) parts.push(plural(guests.pets, "pet"));
  return parts.join(", ");
}
