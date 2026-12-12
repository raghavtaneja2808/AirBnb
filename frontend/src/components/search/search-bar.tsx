"use client";

import { Search as SearchIcon, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { DateRangeCalendar } from "@/components/ui/date-range-calendar";
import { formatStay } from "@/lib/dates";
import { describeGuests, searchParams, type Search } from "@/lib/search";
import { DestinationList } from "./destination-list";
import { GuestPicker } from "./guest-picker";
import { SearchPanel } from "./search-panel";

export type SearchField = "where" | "when" | "who";

type Props = {
  initial: Search;
  /** False while the header shows the small bar. This one then shrinks and fades out. */
  isVisible: boolean;
  open: SearchField | null;
  onOpen: (field: SearchField | null) => void;
};

// The white pill behind the open field. Changing these numbers is what makes it slide.
const PILL = {
  where: "left-0 w-[33%]",
  when: "left-[33%] w-[34%]",
  who: "left-[67%] w-[33%]",
};

/** The large search bar. `open` says which panel is showing; the header owns it. */
export function SearchBar({ initial, isVisible, open, onOpen }: Props) {
  const router = useRouter();
  const whereInput = useRef<HTMLInputElement>(null);
  // A draft: nothing changes on the page until the visitor presses Search.
  const [search, setSearch] = useState(initial);
  const { checkIn, checkOut, guests, location } = search;

  // Opening "Where" from the small bar should let the visitor type straight away.
  useEffect(() => {
    if (open === "where") whereInput.current?.focus({ preventScroll: true });
  }, [open]);

  function submit(event: FormEvent) {
    event.preventDefault();
    onOpen(null);
    router.push(`/s?${searchParams(search)}`);
  }

  return (
    <>
      <form
        role="search"
        onSubmit={submit}
        inert={!isVisible}
        className={`absolute top-1/2 left-1/2 grid h-[66px] w-(--bar-width) -translate-1/2 grid-cols-[33%_34%_33%] ${
          isVisible
            ? "[transition:scale_450ms_var(--ease-spring),opacity_100ms_linear_75ms]"
            : "scale-55 opacity-0 [transition:scale_450ms_var(--ease-spring),opacity_50ms_linear]"
        }`}
      >
        {open && (
          <span
            aria-hidden="true"
            className={`absolute inset-y-0 rounded-full bg-white shadow-open [transition:left_450ms_var(--ease-spring),width_450ms_var(--ease-spring),opacity_150ms_linear] starting:opacity-0 ${PILL[open]}`}
          />
        )}

        <Segment isOpen={open === "where"}>
          <label className="block h-full cursor-pointer pt-[15px] pr-8 pl-8">
            <span className="mb-0.5 block text-xs leading-4 font-medium">Where</span>
            <input
              ref={whereInput}
              value={location}
              onFocus={() => onOpen("where")}
              onClick={() => onOpen("where")}
              onChange={(event) => setSearch({ ...search, location: event.target.value })}
              placeholder="Search destinations"
              autoComplete="off"
              className="block w-full truncate bg-transparent leading-[18px] font-medium outline-none placeholder:font-normal placeholder:text-muted"
            />
          </label>
          {open === "where" && location && (
            <ClearButton
              label="Clear destination"
              onClick={() => {
                setSearch({ ...search, location: "" });
                whereInput.current?.focus();
              }}
            />
          )}
        </Segment>

        <Segment isOpen={open === "when"} divider={open !== "where" && open !== "when"}>
          <SegmentButton
            label="When"
            value={checkIn && checkOut ? formatStay(checkIn, checkOut) : ""}
            hint="Add dates"
            onClick={() => onOpen("when")}
          />
          {open === "when" && checkIn && (
            <ClearButton
              label="Clear dates"
              onClick={() => setSearch({ ...search, checkIn: null, checkOut: null })}
            />
          )}
        </Segment>

        <Segment isOpen={open === "who"} divider={open !== "when" && open !== "who"}>
          <SegmentButton
            label="Who"
            value={describeGuests(guests)}
            hint="Add guests"
            onClick={() => onOpen("who")}
            className={open ? "pr-32" : "pr-16"}
          />
          <SubmitButton isWide={open !== null} />
        </Segment>
      </form>

      <div className="absolute top-[calc(100%+12px)] left-1/2 w-(--bar-width) -translate-x-1/2">
        <SearchPanel
          open={open}
          contents={{
            where: (
              <div className="px-4 py-8">
                <DestinationList
                  typed={location === initial.location ? "" : location}
                  onPick={(city) => {
                    setSearch({ ...search, location: city });
                    onOpen("when");
                  }}
                />
              </div>
            ),
            when: (
              <div className="px-8 pt-8 pb-10">
                <DateRangeCalendar
                  stay={{ checkIn, checkOut }}
                  onChange={(stay) => {
                    setSearch({ ...search, ...stay });
                    if (stay.checkOut) onOpen("who");
                  }}
                />
              </div>
            ),
            who: (
              <div className="px-10 py-9">
                <GuestPicker
                  guests={guests}
                  onChange={(next) => setSearch({ ...search, guests: next })}
                />
              </div>
            ),
          }}
        />
      </div>
    </>
  );
}

function Segment({
  isOpen,
  divider = false,
  children,
}: {
  isOpen: boolean;
  divider?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      className={`relative rounded-full transition-colors before:absolute before:top-1/2 before:left-0 before:h-8 before:w-px before:-translate-y-1/2 before:transition-colors ${
        divider ? "before:bg-line" : "before:bg-transparent"
      } ${isOpen ? "" : "hover:bg-black/8 hover:before:bg-transparent"}`}
    >
      {children}
    </div>
  );
}

function SegmentButton({
  label,
  value,
  hint,
  onClick,
  className = "pr-10",
}: {
  label: string;
  value: string;
  hint: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`block h-full w-full rounded-full pl-[27px] text-left ${className}`}
    >
      <span className="mb-0.5 block text-xs leading-4 font-medium">{label}</span>
      <span className={`block truncate ${value ? "font-medium" : "text-muted"}`}>
        {value || hint}
      </span>
    </button>
  );
}

/** A round button that widens to show the word "Search" while a panel is open. */
function SubmitButton({ isWide }: { isWide: boolean }) {
  return (
    <button
      type="submit"
      aria-label="Search"
      className={`absolute top-1/2 right-[9px] h-12 -translate-y-1/2 overflow-hidden rounded-full bg-brand-dark text-base leading-5 font-medium text-white transition-[width] duration-450 ease-spring ${
        isWide ? "w-[102px]" : "w-12"
      }`}
    >
      <span
        aria-hidden="true"
        className={`cta absolute inset-0 transition-opacity duration-150 ${isWide ? "" : "opacity-0"}`}
      />
      <span className="absolute inset-y-0 left-[15px] flex items-center gap-1.5">
        <SearchIcon size={18} strokeWidth={2.7} className="shrink-0" aria-hidden="true" />
        <span className={`transition-opacity duration-150 ${isWide ? "" : "opacity-0"}`}>
          Search
        </span>
      </span>
    </button>
  );
}

function ClearButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="absolute top-1/2 right-3 grid size-6 -translate-y-1/2 place-items-center rounded-full hover:bg-divider"
    >
      <X size={14} strokeWidth={2.5} />
    </button>
  );
}
