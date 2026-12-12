"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { DateRangeCalendar } from "@/components/ui/date-range-calendar";
import { describeGuests, searchParams, type Search } from "@/lib/search";
import { describeDates } from "./describe-dates";
import { DestinationList } from "./destination-list";
import { GuestPicker } from "./guest-picker";
import { PanelContent, SearchPanel } from "./search-panel";
import { ClearButton, Segment, SegmentButton } from "./search-segment";
import { SubmitButton } from "./submit-button";

export type SearchField = "where" | "when" | "who";

type Props = {
  initial: Search;
  /** False while the header shows the small bar. This one then shrinks and fades out. */
  isVisible: boolean;
  isOpen: boolean;
  /** The open field or, when closed, the one that was open last. */
  field: SearchField;
  timesOpened: number;
  onOpen: (field: SearchField) => void;
  onClose: () => void;
};

// The white pill behind the open field. Changing these numbers is what makes it slide.
const PILL = {
  where: "left-0 w-[33%]",
  when: "left-[33%] w-[34%]",
  who: "left-[67%] w-[33%]",
};

/** The large search bar with its panel. The header decides which field is open. */
export function SearchBar({
  initial,
  isVisible,
  isOpen,
  field,
  timesOpened,
  onOpen,
  onClose,
}: Props) {
  const router = useRouter();
  const whereInput = useRef<HTMLInputElement>(null);
  // A draft: nothing changes on the page until the visitor presses Search.
  const [search, setSearch] = useState(initial);
  const { checkIn, checkOut, guests, location } = search;

  const isWhereOpen = isOpen && field === "where";
  const isWhenOpen = isOpen && field === "when";
  const isWhoOpen = isOpen && field === "who";

  // Opening "Where" from the small bar should let the visitor type straight away.
  useEffect(() => {
    if (isWhereOpen) whereInput.current?.focus({ preventScroll: true });
  }, [isWhereOpen]);

  function submit(event: FormEvent) {
    event.preventDefault();
    onClose();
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
        {isOpen && (
          <span
            aria-hidden="true"
            className={`absolute inset-y-0 rounded-full bg-white shadow-open [transition:left_450ms_var(--ease-spring),width_450ms_var(--ease-spring),opacity_150ms_linear] starting:opacity-0 ${PILL[field]}`}
          />
        )}

        <Segment isOpen={isWhereOpen}>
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
          {isWhereOpen && location && (
            <ClearButton
              label="Clear destination"
              onClick={() => {
                setSearch({ ...search, location: "" });
                whereInput.current?.focus();
              }}
            />
          )}
        </Segment>

        <Segment isOpen={isWhenOpen} divider={!isWhereOpen && !isWhenOpen}>
          <SegmentButton
            label="When"
            value={describeDates(search)}
            hint="Add dates"
            onClick={() => onOpen("when")}
            className="pr-10"
          />
          {isWhenOpen && checkIn && (
            <ClearButton
              label="Clear dates"
              onClick={() => setSearch({ ...search, checkIn: null, checkOut: null })}
            />
          )}
        </Segment>

        <Segment isOpen={isWhoOpen} divider={!isWhenOpen && !isWhoOpen}>
          <SegmentButton
            label="Who"
            value={describeGuests(guests)}
            hint="Add guests"
            onClick={() => onOpen("who")}
            className={isOpen ? "pr-32" : "pr-16"}
          />
          <SubmitButton isWide={isOpen} />
        </Segment>
      </form>

      <div className="absolute top-[calc(100%+12px)] left-1/2 w-(--bar-width) -translate-x-1/2">
        {/* The key gives us a new box each time the search is opened. The old one would slide over
            from wherever it was last time. */}
        {timesOpened > 0 && (
          <SearchPanel key={timesOpened} field={field} isOpen={isOpen}>
            <PanelContent name="where" isShown={field === "where"}>
              <div className="px-4 py-8">
                <DestinationList
                  // Until the visitor types something new, suggest every city.
                  typed={location === initial.location ? "" : location}
                  onPick={(city) => {
                    setSearch({ ...search, location: city });
                    onOpen("when");
                  }}
                />
              </div>
            </PanelContent>
            <PanelContent name="when" isShown={field === "when"}>
              <div className="px-8 pt-8 pb-10">
                <DateRangeCalendar
                  stay={{ checkIn, checkOut }}
                  onChange={(stay) => {
                    setSearch({ ...search, ...stay });
                    if (stay.checkOut) onOpen("who");
                  }}
                />
              </div>
            </PanelContent>
            <PanelContent name="who" isShown={field === "who"}>
              <div className="px-10 py-9">
                <GuestPicker
                  guests={guests}
                  onChange={(next) => setSearch({ ...search, guests: next })}
                />
              </div>
            </PanelContent>
          </SearchPanel>
        )}
      </div>
    </>
  );
}
