"use client";

import { DESTINATIONS } from "@/lib/destinations";

type Props = { typed: string; onPick: (city: string) => void };

export function DestinationList({ typed, onPick }: Props) {
  const text = typed.trim().toLowerCase();
  const matches = DESTINATIONS.filter(({ city, state }) =>
    `${city}, ${state}`.toLowerCase().includes(text),
  );
  if (matches.length === 0) {
    return <p className="px-4 py-2 text-muted">No suggestions. You can still search for “{typed}”.</p>;
  }

  return (
    <>
      <p className="px-4 pb-2 text-xs leading-4">Suggested destinations</p>
      <ul>
        {matches.map(({ city, state, hint, icon: Icon, colours }) => (
          <li key={city}>
            <button
              type="button"
              onClick={() => onPick(city)}
              className="flex w-full items-center gap-4 rounded-2xl px-4 py-2 text-left hover:bg-surface"
            >
              <span className={`grid size-14 shrink-0 place-items-center rounded-xl ${colours}`}>
                <Icon size={26} strokeWidth={1.4} aria-hidden="true" />
              </span>
              <span>
                <span className="block font-medium">
                  {city}, {state}
                </span>
                <span className="mt-0.5 block text-muted">{hint}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
