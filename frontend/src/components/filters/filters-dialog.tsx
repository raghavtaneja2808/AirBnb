"use client";

import type { ReactNode } from "react";
import { Dialog } from "@/components/ui/dialog";
import type { Filters } from "@/lib/filters";
import type { Search } from "@/lib/search";
import { AmenityChips } from "./amenity-chips";
import { FiltersFooter } from "./filters-footer";
import { PriceRange } from "./price-range";
import { PropertyTypeTiles } from "./property-type-tiles";
import { TypeOfPlace } from "./type-of-place";

type Props = {
  isOpen: boolean;
  onClose: () => void;
  search: Search;
  draft: Filters;
  onChange: (filters: Filters) => void;
};

/** Airbnb's Filters pop-up: a section for each kind of filter, and a footer to apply them. */
export function FiltersDialog({ isOpen, onClose, search, draft, onChange }: Props) {
  return (
    <Dialog
      title="Filters"
      showTitle
      isOpen={isOpen}
      onClose={onClose}
      footer={<FiltersFooter search={search} draft={draft} onChange={onChange} onDone={onClose} />}
    >
      <Section title="Type of place">
        <TypeOfPlace
          chosen={draft.roomType}
          onChoose={(roomType) => onChange({ ...draft, roomType })}
        />
      </Section>
      <Section title="Price range" note="Nightly prices before fees">
        <PriceRange
          minPrice={draft.minPrice}
          maxPrice={draft.maxPrice}
          onChange={(minPrice, maxPrice) => onChange({ ...draft, minPrice, maxPrice })}
        />
      </Section>
      <Section title="Amenities">
        <AmenityChips
          chosen={draft.amenities}
          onChange={(amenities) => onChange({ ...draft, amenities })}
        />
      </Section>
      <Section title="Property type">
        <PropertyTypeTiles
          chosen={draft.propertyTypes}
          onChange={(propertyTypes) => onChange({ ...draft, propertyTypes })}
        />
      </Section>
    </Dialog>
  );
}

type SectionProps = { title: string; note?: string; children: ReactNode };

function Section({ title, note, children }: SectionProps) {
  return (
    <section className="border-b border-divider py-8 last:border-b-0">
      <h3 className="text-[22px] leading-[26px] font-medium">{title}</h3>
      {note && <p className="mt-2 text-muted">{note}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}
