"use client";

import { Search as SearchIcon, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { DateRangeCalendar } from "@/components/ui/date-range-calendar";
import { formatStay } from "@/lib/dates";
import { describeGuests, parseSearch, searchParams, type Search } from "@/lib/search";
import { DestinationList } from "./destination-list";
import { GuestPicker } from "./guest-picker";
import type { SearchField } from "./search-bar";

/** Phones: one button that opens a full-screen search with three cards. */
export function SearchSheet({ initial }: { initial: Search }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [search, setSearch] = useState(initial);
  const [open, setOpen] = useState<SearchField>("where");
  const { checkIn, checkOut, guests, location } = search;
  const dates = checkIn && checkOut ? formatStay(checkIn, checkOut) : "";

  // What the closed button shows: the search in the URL, not the unfinished draft.
  const searchedDates =
    initial.checkIn && initial.checkOut ? formatStay(initial.checkIn, initial.checkOut) : "";
  const summary = [searchedDates, describeGuests(initial.guests)].filter(Boolean).join(" · ");

  function submit(event: FormEvent) {
    event.preventDefault();
    dialog.current?.close();
    router.push(`/s?${searchParams(search)}`);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="flex h-14 w-full items-center justify-center gap-2 rounded-full border border-line bg-white font-medium shadow-search"
      >
        {initial.location || summary ? (
          <span className="max-w-full truncate px-6 leading-[18px]">
            {initial.location ? `Homes in ${initial.location}` : "Homes anywhere"}
            <span className="block text-xs font-normal text-muted">
              {summary || "Any dates · Add guests"}
            </span>
          </span>
        ) : (
          <>
            <SearchIcon size={14} strokeWidth={3} aria-hidden="true" />
            Start your search
          </>
        )}
      </button>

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

            <Card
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
                  typed={location === initial.location ? "" : location}
                  onPick={(city) => {
                    setSearch({ ...search, location: city });
                    setOpen("when");
                  }}
                />
              </div>
            </Card>

            <Card
              isOpen={open === "when"}
              title="When's your trip?"
              label="When"
              value={dates || "Add dates"}
              onOpen={() => setOpen("when")}
            >
              <DateRangeCalendar
                stay={{ checkIn, checkOut }}
                onChange={(stay) => {
                  setSearch({ ...search, ...stay });
                  if (stay.checkOut) setOpen("who");
                }}
              />
            </Card>

            <Card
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
            </Card>
          </div>

          <div className="flex items-center justify-between border-t border-line bg-white px-6 py-3">
            <button
              type="button"
              className="text-base font-medium underline"
              onClick={() => {
                setSearch(parseSearch(new URLSearchParams()));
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

function Card({
  isOpen,
  title,
  label,
  value,
  onOpen,
  children,
}: {
  isOpen: boolean;
  title: string;
  label: string;
  value: string;
  onOpen: () => void;
  children: ReactNode;
}) {
  if (!isOpen) {
    return (
      <button
        type="button"
        onClick={onOpen}
        className="flex w-full items-center justify-between rounded-2xl bg-white p-5 font-medium shadow-float"
      >
        <span className="text-muted">{label}</span>
        {value}
      </button>
    );
  }
  return (
    <section className="rounded-3xl bg-white p-6 shadow-panel">
      <h2 className="mb-4 text-[22px] leading-[26px] font-bold">{title}</h2>
      {children}
    </section>
  );
}
