"use client";

import { X } from "lucide-react";
import { GuestPicker } from "@/components/search/guest-picker";
import { DateRangeCalendar } from "@/components/ui/date-range-calendar";
import { plural } from "@/lib/format";
import type { Stay } from "@/lib/stay-rules";
import { PriceDetails } from "./price";
import { useStay } from "./stay-context";
import { ClearDates, StayTitle } from "./stay-title";

// The three pop-ups of the booking card. The card finds the open one by its "data-popup" attribute.

type Props = { onClose: () => void };

export function PricePopup({ onClose }: Props) {
  return (
    <div
      data-popup
      role="dialog"
      aria-label="Price details"
      className="absolute inset-x-6 top-14 z-20 rounded-3xl bg-white p-8 shadow-panel transition-opacity duration-150 starting:opacity-0"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute top-3 right-3 grid size-8 place-items-center rounded-full hover:bg-surface"
      >
        <X size={16} />
      </button>
      <h2 className="mb-5 text-base leading-5 font-medium">Price details</h2>
      <PriceDetails />
    </div>
  );
}

export function GuestsPopup({ onClose }: Props) {
  const { listing, petsAllowed, guests, setGuests } = useStay();

  return (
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
      <button type="button" onClick={onClose} className="mt-4 ml-auto block font-medium underline">
        Close
      </button>
    </div>
  );
}

export function DatesPopup({ onClose }: Props) {
  const { stay, setStay, bookedNights } = useStay();

  /** Picking the checkout day finishes the choice, so the calendar closes. */
  function changeStay(newStay: Stay) {
    setStay(newStay);
    if (newStay.checkOut) onClose();
  }

  return (
    <div
      data-popup
      tabIndex={-1}
      role="dialog"
      aria-label="Choose dates"
      className="absolute max-h-[calc(100dvh-112px)] scroll-mt-6 scroll-mb-14 overflow-y-auto overscroll-contain outline-none -top-4 -right-4 z-20 w-[660px] origin-top-right rounded-3xl bg-white p-8 shadow-panel transition-[opacity,scale] duration-200 starting:scale-95 starting:opacity-0"
    >
      <StayTitle />
      <div className="mt-6">
        <DateRangeCalendar stay={stay} bookedNights={bookedNights} onChange={changeStay} />
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <ClearDates />
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg bg-ink px-4 py-2 font-medium text-white"
        >
          Close
        </button>
      </div>
    </div>
  );
}
