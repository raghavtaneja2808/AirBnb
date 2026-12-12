"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { addDays, addMonths, todayInIndia, type Day } from "@/lib/dates";
import { MAX_DAYS_AHEAD, MAX_NIGHTS, NO_NIGHTS, pickDay, type Stay } from "@/lib/stay-rules";
import { CalendarMonth } from "./calendar-month";

type Props = {
  stay: Stay;
  onChange: (stay: Stay) => void;
  /** Nights that are already taken on this home. Leave out when searching all homes. */
  bookedNights?: ReadonlySet<Day>;
};

/** Two months side by side on larger screens, one month on phones. */
export function DateRangeCalendar({ stay, onChange, bookedNights = NO_NIGHTS }: Props) {
  const today = todayInIndia();
  // A month is the start of a day: "2026-12-20" is in "2026-12".
  const thisMonth = today.slice(0, 7);
  // The latest possible checkout: arrive on the last bookable day and stay as long as allowed.
  const lastMonth = addDays(today, MAX_DAYS_AHEAD + MAX_NIGHTS).slice(0, 7);
  const [month, setMonth] = useState(stay.checkIn?.slice(0, 7) ?? thisMonth);

  return (
    <div className="relative">
      <MonthButton
        label="Previous month"
        className="left-0"
        disabled={month <= thisMonth}
        onClick={() => setMonth(addMonths(month, -1))}
      >
        <ChevronLeft size={18} />
      </MonthButton>
      <MonthButton
        label="Next month"
        className="right-0"
        disabled={month >= lastMonth}
        onClick={() => setMonth(addMonths(month, 1))}
      >
        <ChevronRight size={18} />
      </MonthButton>

      <div className="grid gap-x-12 sm:grid-cols-2">
        {[month, addMonths(month, 1)].map((shown, index) => (
          <div key={shown} className={index === 1 ? "hidden sm:block" : ""}>
            <CalendarMonth
              month={shown}
              today={today}
              stay={stay}
              bookedNights={bookedNights}
              onPick={(day) => onChange(pickDay(stay, day, bookedNights))}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

type MonthButtonProps = {
  label: string;
  className: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
};

function MonthButton({ label, className, disabled, onClick, children }: MonthButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className={`absolute top-0.5 z-10 grid size-8 place-items-center rounded-full enabled:hover:bg-surface disabled:text-line ${className}`}
    >
      {children}
    </button>
  );
}
