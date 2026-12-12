"use client";

import { useQuery } from "@tanstack/react-query";
import { Check, ChevronDown } from "lucide-react";
import { useState } from "react";
import { AMENITY_ICONS } from "@/components/room/amenity-icons";
import { getAmenities } from "@/lib/api/listings";
import { toggle } from "@/lib/filters";

const SHOWN = 8; // the rest are behind "Show more"

type Props = { chosen: string[]; onChange: (amenities: string[]) => void };

/** Round chips for wifi, pool, kitchen... A home must have every chosen one. */
export function AmenityChips({ chosen, onChange }: Props) {
  // The same list, and the same cache, as the host's form.
  const amenities = useQuery({ queryKey: ["amenities"], queryFn: getAmenities });
  const [showAll, setShowAll] = useState(false);

  const all = amenities.data ?? [];
  // Keep the list open if something chosen would otherwise be hidden.
  const hidesAChoice = all.slice(SHOWN).some((amenity) => chosen.includes(amenity.slug));
  const shown = showAll || hidesAChoice ? all : all.slice(0, SHOWN);

  if (amenities.isError) {
    return <p className="text-muted">We couldn&apos;t load the amenities. Please try again later.</p>;
  }

  return (
    <>
      <div className="flex min-h-12 flex-wrap gap-3">
        {shown.map(({ slug, label }) => {
          const Icon = AMENITY_ICONS[slug] ?? Check;
          const isChosen = chosen.includes(slug);
          return (
            <button
              key={slug}
              type="button"
              aria-pressed={isChosen}
              onClick={() => onChange(toggle(chosen, slug))}
              className={`flex h-12 items-center gap-2.5 rounded-full border px-5 text-base leading-5 transition-[scale] active:scale-97 ${
                isChosen
                  ? "border-ink bg-surface ring-1 ring-ink"
                  : "border-line hover:border-ink"
              }`}
            >
              <Icon size={20} strokeWidth={1.5} aria-hidden="true" />
              {label}
            </button>
          );
        })}
      </div>
      {shown.length < all.length && (
        <button
          type="button"
          onClick={() => setShowAll(true)}
          className="mt-6 flex items-center gap-1 text-base leading-5 font-medium underline"
        >
          Show more
          <ChevronDown size={16} aria-hidden="true" />
        </button>
      )}
    </>
  );
}
