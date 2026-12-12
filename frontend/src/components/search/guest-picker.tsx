"use client";

import { CounterRow } from "@/components/ui/counter-row";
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
      <CounterRow
        label="Adults"
        hint="Ages 13 or above"
        count={adults}
        min={fewestAdults}
        canAdd={hasRoom && adults < MAX_GUESTS}
        onChange={(count) => onChange({ ...guests, adults: count })}
      />
      <CounterRow
        label="Children"
        hint="Ages 2–12"
        count={children}
        canAdd={hasRoom && children < MAX_GUESTS - 1}
        onChange={(count) => changeOthers({ ...guests, children: count })}
      />
      <CounterRow
        label="Infants"
        hint="Under 2"
        count={infants}
        canAdd={infants < 5}
        onChange={(count) => changeOthers({ ...guests, infants: count })}
      />
      <CounterRow
        label="Pets"
        hint={petsAllowed ? "Bringing a service animal?" : "Not allowed at this home"}
        count={pets}
        canAdd={petsAllowed && pets < 5}
        onChange={(count) => changeOthers({ ...guests, pets: count })}
      />
    </ul>
  );
}
