"use client";

import { ChevronDown, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GuestPicker } from "@/components/search/guest-picker";
import { DateRangeCalendar } from "@/components/ui/date-range-calendar";
import { formatDay, type Day } from "@/lib/dates";
import { plural } from "@/lib/format";
import { describeGuests } from "@/lib/search";
import { PriceDetails, PriceHeading } from "./price";
import { ReserveButton } from "./reserve-button";
import { useStay } from "./stay-context";
import { ClearDates, StayTitle } from "./stay-title";

/** The card that follows you down the page on larger screens. */
export function BookingCard() {
  const {
    listing,
    petsAllowed,
    bookedNights,
    stay,
    setStay,
    guests,
    setGuests,
    price,
    priceError,
  } = useStay();
  const [open, setOpen] = useState<"dates" | "guests" | "price" | null>(null);
  const card = useRef<HTMLDivElement>(null);

  /** Give the keyboard focus back to the card, because the button it was on may be gone. */
  function close() {
    setOpen(null);
    card.current!.focus({ preventScroll: true });
  }

  // Move the keyboard focus into the calendar. A pop-up can also open below the edge of the
  // screen, so scroll until all of it shows.
  useEffect(() => {
    const popup = card.current!.querySelector<HTMLElement>("[data-popup]");
    if (open === "dates") popup!.focus({ preventScroll: true });
    popup?.scrollIntoView({ block: "nearest" });
  }, [open]);

  // Close the pop-up on Escape or a click anywhere else.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!card.current!.contains(event.target as Node)) setOpen(null);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={card}
      id="booking-card"
      tabIndex={-1}
      className="relative outline-none rounded-2xl bg-white p-6 shadow-panel"
    >
      {price ? (
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={open === "price"}
          onClick={() => setOpen(open === "price" ? null : "price")}
        >
          <PriceHeading className="text-[22px] leading-[26px]" />
        </button>
      ) : (
        <PriceHeading className="text-[22px] leading-[26px]" />
      )}
      {open === "price" && price && (
        <div
          data-popup
          role="dialog"
          aria-label="Price details"
          className="absolute inset-x-6 top-14 z-20 rounded-3xl bg-white p-8 shadow-panel transition-opacity duration-150 starting:opacity-0"
        >
          <button
            type="button"
            aria-label="Close"
            onClick={close}
            className="absolute top-3 right-3 grid size-8 place-items-center rounded-full hover:bg-surface"
          >
            <X size={16} />
          </button>
          <h2 className="mb-5 text-base leading-5 font-medium">Price details</h2>
          <PriceDetails />
        </div>
      )}

      <div className="relative mt-6 rounded-xl border border-[#8c8c8c]">
        <div className="grid grid-cols-2 border-b border-[#8c8c8c]">
          <DateField
            label="Check-in"
            day={stay.checkIn}
            isOpen={open === "dates"}
            onClick={() => setOpen("dates")}
          />
          <DateField
            label="Checkout"
            day={stay.checkOut}
            isOpen={open === "dates"}
            onClick={() => setOpen("dates")}
            className="border-l border-[#8c8c8c]"
          />
        </div>
        <button
          type="button"
          aria-expanded={open === "guests"}
          onClick={() => setOpen(open === "guests" ? null : "guests")}
          className="flex w-full items-center justify-between px-3 py-2.5 text-left"
        >
          <span>
            <FieldLabel>Guests</FieldLabel>
            {describeGuests(guests)}
          </span>
          <ChevronDown
            size={20}
            className={`transition-transform ${open === "guests" ? "rotate-180" : ""}`}
          />
        </button>

        {open === "guests" && (
          <div
            data-popup
            // 320px is where the pop-up starts on the screen, plus a margin below it.
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-320px)] overflow-y-auto overscroll-contain z-20 mt-1 scroll-my-6 rounded-xl bg-white p-4 shadow-panel transition-opacity duration-150 starting:opacity-0"
          >
            <GuestPicker
              guests={guests}
              onChange={setGuests}
              minAdults={1}
              maxGuests={listing.max_guests}
              petsAllowed={petsAllowed}
            />
            <p className="mt-4 text-xs leading-4 text-muted">
              This home has room for {plural(listing.max_guests, "guest")}, not counting infants.
            </p>
            <button
              type="button"
              onClick={close}
              className="mt-4 ml-auto block font-medium underline"
            >
              Close
            </button>
          </div>
        )}
      </div>

      {open === "dates" && (
        <div
          data-popup
          tabIndex={-1}
          role="dialog"
          aria-label="Choose dates"
          className="absolute max-h-[calc(100dvh-112px)] scroll-mt-6 scroll-mb-14 overflow-y-auto overscroll-contain outline-none -top-4 -right-4 z-20 w-[660px] origin-top-right rounded-3xl bg-white p-8 shadow-panel transition-[opacity,scale] duration-200 starting:scale-95 starting:opacity-0"
        >
          <StayTitle />
          <div className="mt-6">
            <DateRangeCalendar
              stay={stay}
              bookedNights={bookedNights}
              onChange={(next) => {
                setStay(next);
                if (next.checkOut) close();
              }}
            />
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <ClearDates />
            <button
              type="button"
              onClick={close}
              className="rounded-lg bg-ink px-4 py-2 font-medium text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {priceError && (
        <p role="alert" className="mt-3 text-[#c13515]">
          {priceError}
        </p>
      )}
      <ReserveButton onPickDates={() => setOpen("dates")} className="mt-4 w-full" />

      {price && <p className="mt-4 text-center">You won&apos;t be charged yet</p>}
    </div>
  );
}

function DateField({
  label,
  day,
  isOpen,
  onClick,
  className = "",
}: {
  label: string;
  day: Day | null;
  isOpen: boolean;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-expanded={isOpen}
      onClick={onClick}
      className={`px-3 py-2.5 text-left ${className}`}
    >
      <FieldLabel>{label}</FieldLabel>
      {day ? (
        formatDay(day, { day: "numeric", month: "short", year: "numeric" })
      ) : (
        <span className="text-muted">Add date</span>
      )}
    </button>
  );
}

function FieldLabel({ children }: { children: React.ReactNode }) {
  return <span className="block text-[10px] leading-3 font-bold uppercase">{children}</span>;
}
