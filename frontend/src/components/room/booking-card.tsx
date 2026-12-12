"use client";

import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { formatDay, type Day } from "@/lib/dates";
import { describeGuests } from "@/lib/search";
import { DatesPopup, GuestsPopup, PricePopup } from "./booking-popups";
import { PriceHeading } from "./price";
import { ReserveButton } from "./reserve-button";
import { useStay } from "./stay-context";

/** The card that follows you down the page on larger screens. */
export function BookingCard() {
  const { stay, guests, price, priceError } = useStay();
  const [open, setOpen] = useState<"dates" | "guests" | "price" | null>(null); // one at a time
  const card = useRef<HTMLDivElement>(null);

  /** Give the keyboard focus back to the card, because the button it was on may be gone. */
  function close() {
    setOpen(null);
    card.current?.focus({ preventScroll: true });
  }

  // Move the keyboard focus into the calendar. A pop-up can also open below the edge of the
  // screen, so scroll until all of it shows.
  useEffect(() => {
    const popup = card.current?.querySelector<HTMLElement>("[data-popup]");
    if (open === "dates") popup?.focus({ preventScroll: true });
    popup?.scrollIntoView({ block: "nearest" });
  }, [open]);

  // Close the pop-up on Escape or a click anywhere else.
  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!card.current?.contains(event.target as Node)) setOpen(null);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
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
      {open === "price" && price && <PricePopup onClose={close} />}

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
        {open === "guests" && <GuestsPopup onClose={close} />}
      </div>
      {open === "dates" && <DatesPopup onClose={close} />}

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

type DateFieldProps = {
  label: string;
  day: Day | null;
  isOpen: boolean;
  onClick: () => void;
  className?: string;
};

function DateField({ label, day, isOpen, onClick, className = "" }: DateFieldProps) {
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

function FieldLabel({ children }: { children: ReactNode }) {
  return <span className="block text-[10px] leading-3 font-bold uppercase">{children}</span>;
}
