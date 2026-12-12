/**
 * A day is plain text such as "2026-12-20", exactly as the API sends it. Text has no time
 * zone, so it can't slip to the day before. It also sorts correctly: "2026-12-09" < "2026-12-20".
 *
 * The helpers below do their maths in UTC only, so the visitor's time zone never matters.
 */
export type Day = string;

const toDate = (day: Day) => new Date(`${day}T00:00:00Z`);
const toDay = (date: Date): Day => date.toISOString().slice(0, 10);

/** Today in India, where all the homes are. "en-CA" writes dates as 2026-12-20. */
export function todayInIndia(): Day {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

export function isDay(text: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return false;
  const date = toDate(text);
  return !Number.isNaN(date.getTime()) && toDay(date) === text; // refuses 2026-02-31
}

export function addDays(day: Day, count: number): Day {
  const date = toDate(day);
  date.setUTCDate(date.getUTCDate() + count);
  return toDay(date);
}

export function countNights(checkIn: Day, checkOut: Day): number {
  return (toDate(checkOut).getTime() - toDate(checkIn).getTime()) / 86_400_000;
}

/** Move a month such as "2026-12" forward or back. */
export function addMonths(month: string, count: number): string {
  const date = toDate(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + count);
  return toDay(date).slice(0, 7);
}

/** The days of a month, with a null for each empty square before the 1st (weeks start on Sunday). */
export function monthSquares(month: string): (Day | null)[] {
  const firstDay = `${month}-01`;
  const nextMonth = `${addMonths(month, 1)}-01`;
  const blanks = toDate(firstDay).getUTCDay(); // 0 for a Sunday, 6 for a Saturday

  const squares: (Day | null)[] = [];
  for (let i = 0; i < blanks; i++) squares.push(null);
  for (let day = firstDay; day < nextMonth; day = addDays(day, 1)) squares.push(day);
  return squares;
}

/** formatDay("2026-12-20", { day: "numeric", month: "short" }) gives "20 Dec". */
export function formatDay(day: Day, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat("en-IN", { ...options, timeZone: "UTC" }).format(toDate(day));
}

/** "20-23 Dec" or "30 Dec - 2 Jan". */
export function formatStay(checkIn: Day, checkOut: Day): string {
  const short: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" };
  const isSameMonth = checkIn.slice(0, 7) === checkOut.slice(0, 7);
  if (isSameMonth) return `${Number(checkIn.slice(8))}–${formatDay(checkOut, short)}`;
  return `${formatDay(checkIn, short)} – ${formatDay(checkOut, short)}`;
}
