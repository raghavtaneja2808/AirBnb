"use client";

import { countNights, formatDay } from "@/lib/dates";
import { plural } from "@/lib/format";
import { useStay } from "./stay-context";

// "20 Dec 2026"
const DATE_STYLE: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" };

/** The heading above a calendar. It tells the visitor what to pick next. */
export function StayTitle() {
  const { listing, stay } = useStay();
  const { checkIn, checkOut } = stay;

  let title = "Select check-in date";
  let text = "Add your travel dates for exact pricing";
  if (checkIn && !checkOut) {
    title = "Select checkout date";
  }
  if (checkIn && checkOut) {
    title = `${plural(countNights(checkIn, checkOut), "night")} in ${listing.city}`;
    text = `${formatDay(checkIn, DATE_STYLE)} – ${formatDay(checkOut, DATE_STYLE)}`;
  }

  return (
    <>
      <h2 className="text-[22px] leading-[26px] font-medium">{title}</h2>
      <p className="mt-2 text-muted">{text}</p>
    </>
  );
}

export function ClearDates() {
  const { stay, setStay } = useStay();
  return (
    <button
      type="button"
      disabled={!stay.checkIn}
      onClick={() => setStay({ checkIn: null, checkOut: null })}
      className="rounded-lg px-3 py-2 font-medium underline enabled:hover:bg-surface disabled:text-[#c1c1c1]"
    >
      Clear dates
    </button>
  );
}
