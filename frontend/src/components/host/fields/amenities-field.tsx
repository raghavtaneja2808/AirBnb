"use client";

import { useQuery } from "@tanstack/react-query";
import { AMENITY_ICONS } from "@/components/room/amenity-icons";
import { getAmenities } from "@/lib/api/listings";
import { Choice } from "../choice";
import type { FieldProps } from "./field-props";

/** Wifi, pool, kitchen... The host can choose as many as they like. */
export function AmenitiesField({ home, onChange }: FieldProps) {
  const amenities = useQuery({ queryKey: ["amenities"], queryFn: getAmenities });

  function toggle(slug: string) {
    const others = home.amenities.filter((item) => item !== slug);
    const wasChosen = others.length < home.amenities.length;
    onChange({ ...home, amenities: wasChosen ? others : [...others, slug] });
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {amenities.data?.map(({ slug, label }) => {
        const Icon = AMENITY_ICONS[slug];
        return (
          <Choice
            key={slug}
            isChosen={home.amenities.includes(slug)}
            onClick={() => toggle(slug)}
            className="flex flex-col"
          >
            <Icon size={30} strokeWidth={1.5} aria-hidden="true" />
            <span className="mt-3 block font-medium">{label}</span>
          </Choice>
        );
      })}
    </div>
  );
}
