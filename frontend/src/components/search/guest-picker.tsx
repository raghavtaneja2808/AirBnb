"use client";

import { Minus, Plus } from "lucide-react";
import type { ReactNode } from "react";
import { guestCount, MAX_GUESTS, type Guests } from "@/lib/search";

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
  const { adults, children, infants, pets } = guests;
  const hasRoom = guestCount(guests) < maxGuests;

  // Children, infants and pets can't travel alone, so the last adult has to stay with them.
  const hasOthers = children + infants + pets > 0;
  const fewestAdults = hasOthers ? Math.max(minAdults, 1) : minAdults;

  // For the same reason, the first child, infant or pet brings an adult along.
  function changeOthers(next: Guests) {
    onChange({ ...next, adults: Math.max(next.adults, 1) });
  }

  return (
    <ul className="divide-y divide-divider">
      <GuestRow
        label="Adults"
        hint="Ages 13 or above"
        count={adults}
        min={fewestAdults}
        canAdd={hasRoom && adults < MAX_GUESTS}
        onChange={(count) => onChange({ ...guests, adults: count })}
      />
      <GuestRow
        label="Children"
        hint="Ages 2–12"
        count={children}
        canAdd={hasRoom && children < MAX_GUESTS - 1}
        onChange={(count) => changeOthers({ ...guests, children: count })}
      />
      <GuestRow
        label="Infants"
        hint="Under 2"
        count={infants}
        canAdd={infants < 5}
        onChange={(count) => changeOthers({ ...guests, infants: count })}
      />
      <GuestRow
        label="Pets"
        hint={petsAllowed ? "Bringing a service animal?" : "Not allowed at this home"}
        count={pets}
        canAdd={petsAllowed && pets < 5}
        onChange={(count) => changeOthers({ ...guests, pets: count })}
      />
    </ul>
  );
}

type GuestRowProps = {
  label: string;
  hint: string;
  count: number;
  min?: number;
  canAdd: boolean;
  onChange: (count: number) => void;
};

function GuestRow({ label, hint, count, min = 0, canAdd, onChange }: GuestRowProps) {
  return (
    <li className="flex items-center justify-between py-6 first:pt-0 last:pb-0">
      <div>
        <p className="text-base leading-5 font-medium">{label}</p>
        <p className="mt-0.5 text-muted">{hint}</p>
      </div>
      <div className="flex items-center gap-2">
        <StepButton
          label={`Fewer ${label.toLowerCase()}`}
          disabled={count <= min}
          onClick={() => onChange(count - 1)}
        >
          <Minus size={14} strokeWidth={2.5} />
        </StepButton>
        <span className="w-7 text-center text-base leading-5" aria-live="polite">
          {count}
        </span>
        <StepButton
          label={`More ${label.toLowerCase()}`}
          disabled={!canAdd}
          onClick={() => onChange(count + 1)}
        >
          <Plus size={14} strokeWidth={2.5} />
        </StepButton>
      </div>
    </li>
  );
}

type StepButtonProps = {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
};

function StepButton({ label, disabled, onClick, children }: StepButtonProps) {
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
