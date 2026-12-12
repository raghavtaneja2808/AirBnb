"use client";

import { DateRangeCalendar } from "@/components/ui/date-range-calendar";
import { ClearDates, StayTitle } from "./booking-card";
import { useStay } from "./stay-context";

/** The calendar in the middle of the page. Taken nights are crossed out. */
export function Availability() {
  const { stay, setStay, bookedNights } = useStay();
  return (
    <section id="calendar" className="scroll-mt-24 py-8 sm:py-12">
      <StayTitle />
      <div className="mt-6">
        <DateRangeCalendar stay={stay} bookedNights={bookedNights} onChange={setStay} />
      </div>
      <div className="mt-4 flex justify-end">
        <ClearDates />
      </div>
    </section>
  );
}
