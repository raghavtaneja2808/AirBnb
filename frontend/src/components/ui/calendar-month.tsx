import { formatDay, monthSquares, type Day } from "@/lib/dates";
import { canCheckIn, canCheckOut, NO_NIGHTS, type Stay } from "@/lib/stay-rules";

type MonthProps = {
  month: string; // such as "2026-12"
  today: Day;
  stay: Stay;
  bookedNights: ReadonlySet<Day>;
  onPick: (day: Day) => void;
};

export function CalendarMonth({ month, today, stay, bookedNights, onPick }: MonthProps) {
  return (
    <>
      <h3 className="py-2 text-center text-base leading-5 font-medium">
        {formatDay(`${month}-01`, { month: "long", year: "numeric" })}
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
        {monthSquares(month).map((day, square) => {
          if (day === null) return <span key={square} />;
          return (
            <DayButton
              key={day}
              day={day}
              stay={stay}
              isPossible={isPossible(day, stay, today, bookedNights)}
              // A home's page crosses out unavailable days. The search calendar only greys them.
              crossOut={bookedNights !== NO_NIGHTS}
              onPick={onPick}
            />
          );
        })}
      </div>
    </>
  );
}

/** While choosing a check-out, days before the check-in stay clickable to change it. */
function isPossible(day: Day, stay: Stay, today: Day, bookedNights: ReadonlySet<Day>): boolean {
  const { checkIn, checkOut } = stay;
  if (checkIn && !checkOut && day > checkIn) return canCheckOut(day, checkIn, bookedNights);
  return canCheckIn(day, today, bookedNights);
}

type DayButtonProps = {
  day: Day;
  stay: Stay;
  isPossible: boolean;
  crossOut: boolean;
  onPick: (day: Day) => void;
};

function DayButton({ day, stay, isPossible, crossOut, onPick }: DayButtonProps) {
  const { checkIn, checkOut } = stay;
  const isStart = day === checkIn;
  const isEnd = day === checkOut;
  const isInside = checkIn !== null && checkOut !== null && day > checkIn && day < checkOut;

  // The grey band runs behind the days. It covers only half of the first and last day.
  let band = "";
  if (isInside) band = "bg-surface";
  else if (isStart && checkOut) band = "bg-linear-to-r from-transparent from-50% to-surface to-50%";
  else if (isEnd) band = "bg-linear-to-l from-transparent from-50% to-surface to-50%";

  function pick() {
    // The chosen days always look clickable, but may not be possible as a new check-in.
    if (isPossible) onPick(day);
  }

  return (
    <div className={band}>
      <button
        type="button"
        disabled={!isPossible && !isStart && !isEnd}
        onClick={pick}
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
