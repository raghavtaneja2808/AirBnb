"use client";

import { useState } from "react";
import { GuestPicker } from "@/components/search/guest-picker";
import { DateRangeCalendar } from "@/components/ui/date-range-calendar";
import { Dialog } from "@/components/ui/dialog";
import { formatStay } from "@/lib/dates";
import { ClearDates, StayTitle } from "./booking-card";
import { PriceBreakdown, PriceHeading } from "./price";
import { ReserveButton } from "./reserve-button";
import { useStay } from "./stay-context";

/** Phones and tablets: the price and the Reserve button, always at the bottom of the screen. */
export function BookingBar() {
  const { listing, petsAllowed, bookedNights, stay, setStay, guests, setGuests, priceError } =
    useStay();
  const [isOpen, setIsOpen] = useState(false);
  const { checkIn, checkOut } = stay;

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-4 border-t border-line bg-white px-6 pt-4 pb-[max(16px,env(safe-area-inset-bottom))] lg:hidden">
        <button type="button" onClick={() => setIsOpen(true)} className="text-left">
          <PriceHeading className="text-base leading-5" />
          {checkIn && checkOut && (
            <span
              className={`mt-0.5 block text-xs leading-4 ${priceError ? "text-[#c13515]" : "text-muted"}`}
            >
              {priceError ?? formatStay(checkIn, checkOut)}
            </span>
          )}
        </button>
        <ReserveButton onPickDates={() => setIsOpen(true)} className="shrink-0" />
      </div>

      <Dialog
        title="Choose dates and guests"
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        footer={
          <div className="flex items-center justify-between">
            <ClearDates />
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-lg bg-ink px-6 py-3.5 text-base leading-5 font-medium text-white"
            >
              Save
            </button>
          </div>
        }
      >
        <StayTitle />
        <div className="mt-6">
          <DateRangeCalendar stay={stay} bookedNights={bookedNights} onChange={setStay} />
        </div>
        {priceError && (
          <p role="alert" className="mt-4 text-[#c13515]">
            {priceError}
          </p>
        )}
        <h3 className="mt-8 mb-6 border-t border-divider pt-8 text-lg leading-6 font-medium">
          Guests
        </h3>
        <GuestPicker
          guests={guests}
          onChange={setGuests}
          minAdults={1}
          maxGuests={listing.max_guests}
          petsAllowed={petsAllowed}
        />
        <div className="mt-8 border-t border-divider pt-8 empty:hidden">
          <PriceBreakdown />
        </div>
      </Dialog>
    </>
  );
}
