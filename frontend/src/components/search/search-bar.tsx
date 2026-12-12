"use client";

import { Search as SearchIcon, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import { DateRangeCalendar } from "@/components/ui/date-range-calendar";
import { formatStay } from "@/lib/dates";
import { describeGuests, searchParams, type Search } from "@/lib/search";
import { DestinationList } from "./destination-list";
import { GuestPicker } from "./guest-picker";

export type SearchField = "where" | "when" | "who";

type Props = {
  initial: Search;
  open: SearchField | null;
  onOpen: (field: SearchField | null) => void;
};

/** The large search bar. `open` says which panel is showing; the header owns it. */
export function SearchBar({ initial, open, onOpen }: Props) {
  const router = useRouter();
  const whereInput = useRef<HTMLInputElement>(null);
  // A draft: nothing changes on the page until the visitor presses Search.
  const [search, setSearch] = useState(initial);
  const { checkIn, checkOut, guests, location } = search;

  function submit(event: FormEvent) {
    event.preventDefault();
    onOpen(null);
    router.push(`/s?${searchParams(search)}`);
  }

  return (
    <form
      role="search"
      onSubmit={submit}
      className={`relative mx-auto flex h-[66px] w-full max-w-[850px] items-center rounded-full border border-line transition-colors ${
        open ? "bg-divider" : "bg-white shadow-search"
      }`}
    >
      <Segment isOpen={open === "where"} className="flex-[278]">
        <label className="block h-full cursor-pointer py-[14px] pr-8 pl-8">
          <span className="block text-xs leading-[18px] font-medium">Where</span>
          <input
            ref={whereInput}
            value={location}
            autoFocus={open === "where"}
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
      <Divider hidden={open === "where" || open === "when"} />

      <Segment isOpen={open === "when"} className="flex-[283]">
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
      <Divider hidden={open === "when" || open === "who"} />

      <Segment isOpen={open === "who"} className="flex-[278]">
        <SegmentButton
          label="Who"
          value={describeGuests(guests)}
          hint="Add guests"
          onClick={() => onOpen("who")}
          className={open ? "pr-32" : "pr-16"}
        />
        <button
          type="submit"
          aria-label="Search"
          className={`absolute top-1/2 right-2 flex h-12 -translate-y-1/2 items-center justify-center gap-2 rounded-full text-base leading-5 font-medium text-white ${
            open ? "cta w-[100px]" : "w-12 bg-brand-dark"
          }`}
        >
          <SearchIcon size={16} strokeWidth={3} aria-hidden="true" />
          {open && "Search"}
        </button>
      </Segment>

      {open === "where" && (
        <Panel className="left-0 w-[425px] px-4 py-8">
          <DestinationList
            typed={location === initial.location ? "" : location}
            onPick={(city) => {
              setSearch({ ...search, location: city });
              onOpen("when");
            }}
          />
        </Panel>
      )}
      {open === "when" && (
        <Panel className="inset-x-0 px-8 pt-8 pb-10">
          <DateRangeCalendar
            stay={{ checkIn, checkOut }}
            onChange={(stay) => {
              setSearch({ ...search, ...stay });
              if (stay.checkOut) onOpen("who");
            }}
          />
        </Panel>
      )}
      {open === "who" && (
        <Panel className="right-0 w-[425px] px-10 py-9">
          <GuestPicker guests={guests} onChange={(next) => setSearch({ ...search, guests: next })} />
        </Panel>
      )}
    </form>
  );
}

function Segment({
  isOpen,
  className,
  children,
}: {
  isOpen: boolean;
  className: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`relative h-[66px] rounded-full transition-colors ${
        isOpen ? "bg-white shadow-open" : "hover:bg-black/8"
      } ${className}`}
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
      className={`block h-full w-full rounded-full pl-6 text-left ${className}`}
    >
      <span className="block text-xs leading-[18px] font-medium">{label}</span>
      <span className={`block truncate ${value ? "font-medium" : "text-muted"}`}>
        {value || hint}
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

function Divider({ hidden }: { hidden: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`h-8 w-px shrink-0 ${hidden ? "bg-transparent" : "bg-line"}`}
    />
  );
}

function Panel({ className, children }: { className: string; children: ReactNode }) {
  return (
    <div
      className={`absolute top-[calc(100%+12px)] max-h-[calc(100dvh-200px)] overflow-y-auto rounded-[32px] bg-white shadow-panel ${className}`}
    >
      {children}
    </div>
  );
}
