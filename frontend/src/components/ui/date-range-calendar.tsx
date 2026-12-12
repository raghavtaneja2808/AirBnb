"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { addDays, addMonths, formatDay, monthSquares, todayInIndia, type Day } from "@/lib/dates";
import {
  canCheckIn,
  canCheckOut,
  MAX_DAYS_AHEAD,
  MAX_NIGHTS,
  NO_NIGHTS,
  pickDay,
  type Stay,
} from "@/lib/stay-rules";

type Props = {
  stay: Stay;
  onChange: (stay: Stay) => void;
  /** Nights that are already taken on this home. Leave out when searching all homes. */
  bookedNights?: ReadonlySet<Day>;
};

/** Two months side by side on larger screens, one month on phones. */
export function DateRangeCalendar({ stay, onChange, bookedNights = NO_NIGHTS }: Props) {
  const today = todayInIndia();
  const thisMonth = today.slice(0, 7);
  // The latest possible checkout: arrive on the last bookable day and stay as long as allowed.
  const lastMonth = addDays(today, MAX_DAYS_AHEAD + MAX_NIGHTS).slice(0, 7);
  const [month, setMonth] = useState(stay.checkIn?.slice(0, 7) ?? thisMonth);

  function pick(day: Day) {
    // The chosen days always look clickable, but may not be possible as a new check-in.
    if (isEnabled(day, stay, today, bookedNights)) onChange(pickDay(stay, day, bookedNights));
  }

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
            <h3 className="py-2 text-center text-base leading-5 font-medium">
              {formatDay(`${shown}-01`, { month: "long", year: "numeric" })}
            </h3>
            <div className="mt-3 grid grid-cols-7 gap-y-0.5 text-center">
              {["S", "M", "T", "W", "T", "F", "S"].map((letter, weekday) => (
                <span
                  key={weekday}
                  aria-hidden="true"
                  className="pb-3 text-xs leading-4 font-medium text-muted"
                >
                  {letter}
                </span>
              ))}
              {monthSquares(shown).map((day, square) =>
                day === null ? (
                  <span key={square} />
                ) : (
                  <DayButton
                    key={day}
                    day={day}
                    stay={stay}
                    enabled={isEnabled(day, stay, today, bookedNights)}
                    crossOut={bookedNights !== NO_NIGHTS}
                    onClick={() => pick(day)}
                  />
                ),
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** While choosing a check-out, days before the check-in stay clickable to change it. */
function isEnabled(day: Day, stay: Stay, today: Day, bookedNights: ReadonlySet<Day>): boolean {
  const isChoosingCheckOut = stay.checkIn !== null && stay.checkOut === null;
  if (isChoosingCheckOut && day > stay.checkIn!) {
    return canCheckOut(day, stay.checkIn!, bookedNights);
  }
  return canCheckIn(day, today, bookedNights);
}

type DayButtonProps = {
  day: Day;
  stay: Stay;
  enabled: boolean;
  /** Listing pages cross out unavailable days. The search calendar only greys them. */
  crossOut: boolean;
  onClick: () => void;
};

function DayButton({ day, stay, enabled, crossOut, onClick }: DayButtonProps) {
  const { checkIn, checkOut } = stay;
  const isStart = day === checkIn;
  const isEnd = day === checkOut;
  const isInside = checkIn !== null && checkOut !== null && day > checkIn && day < checkOut;

  // The grey band runs behind the days. It covers only half of the first and last day.
  let band = "";
  if (isInside) band = "bg-surface";
  else if (isStart && checkOut) band = "bg-linear-to-r from-transparent from-50% to-surface to-50%";
  else if (isEnd) band = "bg-linear-to-l from-transparent from-50% to-surface to-50%";

  return (
    <div className={band}>
      <button
        type="button"
        disabled={!enabled && !isStart && !isEnd}
        onClick={onClick}
        aria-label={formatDay(day, {
          weekday: "long",
          day: "numeric",
          month: "long",
          year: "numeric",
        })}
        aria-pressed={isStart || isEnd}
        className={`mx-auto grid aspect-square w-full max-w-[52px] place-items-center rounded-full border border-transparent font-medium enabled:hover:border-ink disabled:font-normal disabled:text-[#c1c1c1] aria-pressed:bg-ink aria-pressed:text-white ${
          crossOut ? "disabled:line-through" : ""
        }`}
      >
        {Number(day.slice(8))}
      </button>
    </div>
  );
}

function MonthButton({
  label,
  className,
  disabled,
  onClick,
  children,
}: {
  label: string;
  className: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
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
