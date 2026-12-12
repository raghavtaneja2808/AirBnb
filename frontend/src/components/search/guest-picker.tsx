"use client";

import { Minus, Plus } from "lucide-react";
import { guestCount, MAX_GUESTS, type Guests } from "@/lib/search";

const ROWS: { name: keyof Guests; label: string; hint: string; max: number }[] = [
  { name: "adults", label: "Adults", hint: "Ages 13 or above", max: MAX_GUESTS },
  { name: "children", label: "Children", hint: "Ages 2–12", max: MAX_GUESTS - 1 },
  { name: "infants", label: "Infants", hint: "Under 2", max: 5 },
  { name: "pets", label: "Pets", hint: "Bringing a service animal?", max: 5 },
];

type Props = {
  guests: Guests;
  onChange: (guests: Guests) => void;
  /** A search can leave the guests empty. A booking needs at least one adult. */
  minAdults?: number;
  maxGuests?: number;
  petsAllowed?: boolean;
};

export function GuestPicker({
  guests,
  onChange,
  minAdults = 0,
  maxGuests = MAX_GUESTS,
  petsAllowed = true,
}: Props) {
  const othersNeedAnAdult = guests.children + guests.infants + guests.pets > 0;

  function change(name: keyof Guests, step: number) {
    const next = { ...guests, [name]: guests[name] + step };
    // Children, infants and pets can't travel alone, so add an adult with the first one.
    if (next.adults === 0 && name !== "adults") next.adults = 1;
    onChange(next);
  }

  return (
    <ul className="divide-y divide-divider">
      {ROWS.map(({ name, label, hint, max }) => {
        const min = name === "adults" ? Math.max(minAdults, othersNeedAnAdult ? 1 : 0) : 0;
        const countsAsGuest = name === "adults" || name === "children";
        const isFull =
          (countsAsGuest && guestCount(guests) >= maxGuests) || (name === "pets" && !petsAllowed);
        return (
          <li key={name} className="flex items-center justify-between py-6 first:pt-0 last:pb-0">
            <div>
              <p className="text-base leading-5 font-medium">{label}</p>
              <p className="mt-0.5 text-muted">
                {name === "pets" && !petsAllowed ? "Not allowed at this home" : hint}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StepButton
                label={`Fewer ${label.toLowerCase()}`}
                disabled={guests[name] <= min}
                onClick={() => change(name, -1)}
              >
                <Minus size={14} strokeWidth={2.5} />
              </StepButton>
              <span className="w-7 text-center text-base leading-5" aria-live="polite">
                {guests[name]}
              </span>
              <StepButton
                label={`More ${label.toLowerCase()}`}
                disabled={isFull || guests[name] >= max}
                onClick={() => change(name, 1)}
              >
                <Plus size={14} strokeWidth={2.5} />
              </StepButton>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-full bg-[#f2f2f2] enabled:hover:bg-divider disabled:text-[#c1c1c1]"
    >
      {children}
    </button>
  );
}
