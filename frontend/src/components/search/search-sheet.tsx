"use client";

import { Search as SearchIcon, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { DateRangeCalendar } from "@/components/ui/date-range-calendar";
import { describeGuests, NO_GUESTS, searchParams, type Search } from "@/lib/search";
import { describeDates } from "./describe-dates";
import { DestinationList } from "./destination-list";
import { GuestPicker } from "./guest-picker";
import type { SearchField } from "./search-bar";
import { SearchSheetButton } from "./search-sheet-button";
import { SearchSheetCard } from "./search-sheet-card";

const EMPTY_SEARCH: Search = { location: "", checkIn: null, checkOut: null, guests: NO_GUESTS };

/** Phones: one button that opens a full-screen search with three cards. */
export function SearchSheet({ initial }: { initial: Search }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  // A draft: nothing changes on the page until the visitor presses Search.
  const [search, setSearch] = useState(initial);
  const [open, setOpen] = useState<SearchField>("where");
  const { checkIn, checkOut, guests, location } = search;

  function submit(event: FormEvent) {
    event.preventDefault();
    dialog.current?.close();
    router.push(`/s?${searchParams(search)}`);
  }

  return (
    <>
      {/* This shows the search in the URL, not the unfinished draft. */}
      <SearchSheetButton search={initial} onClick={() => dialog.current?.showModal()} />

      <dialog
        ref={dialog}
        aria-label="Search"
        className="m-0 h-dvh max-h-none w-full max-w-none bg-surface"
      >
        <form onSubmit={submit} className="flex h-full flex-col">
          <div className="flex-1 space-y-3 overflow-y-auto p-4">
            <button
              type="button"
              aria-label="Close search"
              onClick={() => dialog.current?.close()}
              className="ml-auto grid size-8 place-items-center rounded-full bg-white shadow-float"
            >
              <X size={16} />
            </button>

            <SearchSheetCard
              isOpen={open === "where"}
              title="Where?"
              label="Where"
              value={location || "I'm flexible"}
              onOpen={() => setOpen("where")}
            >
              <input
                value={location}
                onChange={(event) => setSearch({ ...search, location: event.target.value })}
                placeholder="Search destinations"
                aria-label="Destination"
                autoComplete="off"
                className="mb-5 h-14 w-full rounded-xl border border-[#8c8c8c] px-4 text-base placeholder:text-muted"
              />
              <div className="-mx-4">
                <DestinationList
                  // Until the visitor types something new, suggest every city.
                  typed={location === initial.location ? "" : location}
                  onPick={(city) => {
                    setSearch({ ...search, location: city });
                    setOpen("when");
                  }}
                />
              </div>
            </SearchSheetCard>

            <SearchSheetCard
              isOpen={open === "when"}
              title="When's your trip?"
              label="When"
              value={describeDates(search) || "Add dates"}
              onOpen={() => setOpen("when")}
            >
              <DateRangeCalendar
                stay={{ checkIn, checkOut }}
                onChange={(stay) => {
                  setSearch({ ...search, ...stay });
                  if (stay.checkOut) setOpen("who");
                }}
              />
            </SearchSheetCard>

            <SearchSheetCard
              isOpen={open === "who"}
              title="Who's coming?"
              label="Who"
              value={describeGuests(guests) || "Add guests"}
              onOpen={() => setOpen("who")}
            >
              <GuestPicker
                guests={guests}
                onChange={(next) => setSearch({ ...search, guests: next })}
              />
            </SearchSheetCard>
          </div>

          <div className="flex items-center justify-between border-t border-line bg-white px-6 py-3">
            <button
              type="button"
              className="text-base font-medium underline"
              onClick={() => {
                setSearch(EMPTY_SEARCH);
                setOpen("where");
              }}
            >
              Clear all
            </button>
            <button
              type="submit"
              className="cta flex h-12 items-center gap-2 rounded-lg px-6 text-base font-medium text-white"
            >
              <SearchIcon size={16} strokeWidth={3} aria-hidden="true" />
              Search
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}
