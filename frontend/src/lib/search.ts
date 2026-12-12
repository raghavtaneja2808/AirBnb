import { countNights, isDay } from "./dates";
import type { Stay } from "./stay-rules";

export type Guests = { adults: number; children: number; infants: number; pets: number };
export type Search = Stay & { location: string; guests: Guests };

export const MAX_GUESTS = 16;

/** Read a search from the URL. Anything invalid is ignored, because people edit URLs. */
export function parseSearch(params: URLSearchParams): Search {
  const count = (name: string) => {
    const value = Number(params.get(name));
    return Number.isInteger(value) && value > 0 ? Math.min(value, MAX_GUESTS) : 0;
  };
  const checkIn = params.get("check_in") ?? "";
  const checkOut = params.get("check_out") ?? "";
  const hasDates = isDay(checkIn) && isDay(checkOut) && countNights(checkIn, checkOut) > 0;

  return {
    location: params.get("location") ?? "",
    checkIn: hasDates ? checkIn : null,
    checkOut: hasDates ? checkOut : null,
    guests: {
      adults: count("adults"),
      children: count("children"),
      infants: count("infants"),
      pets: count("pets"),
    },
  };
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

export function describeGuests(guests: Guests): string {
  const part = (count: number, word: string) =>
    count > 0 ? [`${count} ${word}${count > 1 ? "s" : ""}`] : [];
  return [
    ...part(guestCount(guests), "guest"),
    ...part(guests.infants, "infant"),
    ...part(guests.pets, "pet"),
  ].join(", ");
}
