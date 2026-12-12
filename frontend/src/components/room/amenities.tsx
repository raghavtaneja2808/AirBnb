"use client";

import { Check } from "lucide-react";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import type { Amenity } from "@/lib/api/types";
import { AMENITY_ICONS } from "./amenity-icons";

const SHOWN = 8; // the rest are behind the "Show all" button

export function Amenities({ amenities }: { amenities: Amenity[] }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <section id="amenities" className="scroll-mt-20 border-b border-line py-8 sm:py-12">
      <h2 className="text-[22px] leading-[26px] font-medium">What this place offers</h2>
      <ul className="mt-6 grid gap-x-4 gap-y-6 sm:grid-cols-2">
        {amenities.slice(0, SHOWN).map((amenity) => (
          <AmenityRow key={amenity.slug} amenity={amenity} />
        ))}
      </ul>
      {amenities.length > SHOWN && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="mt-8 w-full rounded-xl bg-[#f2f2f2] px-6 py-3.5 text-base leading-5 font-medium hover:bg-divider sm:w-auto"
        >
          Show all {amenities.length} amenities
        </button>
      )}
      <Dialog title="What this place offers" isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <h2 className="text-[26px] leading-[30px] font-medium">What this place offers</h2>
        <ul className="mt-4 divide-y divide-divider">
          {amenities.map((amenity) => (
            <AmenityRow key={amenity.slug} amenity={amenity} className="py-6" />
          ))}
        </ul>
      </Dialog>
    </section>
  );
}

type AmenityRowProps = { amenity: Amenity; className?: string };

function AmenityRow({ amenity, className = "" }: AmenityRowProps) {
  const Icon = AMENITY_ICONS[amenity.slug] ?? Check;
  return (
    <li className={`flex items-center gap-4 text-base leading-5 ${className}`}>
      <Icon size={24} strokeWidth={1.5} aria-hidden="true" />
      {amenity.label}
    </li>
  );
}
