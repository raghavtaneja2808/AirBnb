import { addDays, countNights, type Day } from "./dates.ts";

// The same limits as backend/app/services/bookings.py. The server checks them again.
export const MAX_NIGHTS = 30;
export const MAX_DAYS_AHEAD = 365;

/** For when no particular home is meant, so no nights are taken. */
export const NO_NIGHTS: ReadonlySet<Day> = new Set();

export type Stay = { checkIn: Day | null; checkOut: Day | null };

/** Can a guest arrive on this day? */
export function canCheckIn(day: Day, today: Day, bookedNights = NO_NIGHTS): boolean {
  return day >= today && day <= addDays(today, MAX_DAYS_AHEAD) && !bookedNights.has(day);
}

/**
 * Can a guest who arrives on `checkIn` leave on this day? Every night in between must be free.
 * The day of leaving may be booked, because the next guest sleeps there that night.
 */
export function canCheckOut(day: Day, checkIn: Day, bookedNights = NO_NIGHTS): boolean {
  if (day <= checkIn || countNights(checkIn, day) > MAX_NIGHTS) return false;
  for (let night = checkIn; night < day; night = addDays(night, 1)) {
    if (bookedNights.has(night)) return false;
  }
  return true;
}

/** What happens when the visitor clicks a day in the calendar. */
export function pickDay(stay: Stay, day: Day, bookedNights: ReadonlySet<Day>): Stay {
  const isChoosingCheckOut = stay.checkIn !== null && stay.checkOut === null;
  if (isChoosingCheckOut && canCheckOut(day, stay.checkIn!, bookedNights)) {
    return { checkIn: stay.checkIn, checkOut: day };
  }
  return { checkIn: day, checkOut: null };
}
