"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import type { ListingCardData } from "@/lib/api/listings";
import { ListingCard } from "./listing-card";

type Props = { title: string; listings: ListingCardData[]; eager?: boolean };

/** One titled row of cards that scrolls sideways, such as "Popular homes in Goa". */
export function ListingRow({ title, listings, eager = false }: Props) {
  const row = useRef<HTMLUListElement>(null);

  function scroll(direction: number) {
    const element = row.current;
    element?.scrollBy({ left: direction * element.clientWidth, behavior: "smooth" });
  }

  return (
    <section className="pt-8">
      <div className="page-x flex items-center justify-between">
        <h2 className="text-lg leading-6 font-medium sm:text-[22px] sm:leading-[26px]">{title}</h2>
        <div className="hidden gap-2 sm:flex">
          <RowButton label={`Back in ${title}`} onClick={() => scroll(-1)}>
            <ChevronLeft size={16} />
          </RowButton>
          <RowButton label={`More in ${title}`} onClick={() => scroll(1)}>
            <ChevronRight size={16} />
          </RowButton>
        </div>
      </div>
      <ul
        ref={row}
        className="page-x no-scrollbar card-columns mt-4 grid snap-x scroll-px-6 auto-cols-[calc((100%-(var(--columns)-1)*12px)/var(--columns))] grid-flow-col gap-3 overflow-x-auto sm:scroll-px-8 lg:scroll-px-12"
      >
        {listings.map((listing, index) => (
          <li key={listing.id} className="snap-start">
            <ListingCard listing={listing} eager={eager && index < 7} layout="row" />
          </li>
        ))}
      </ul>
    </section>
  );
}

function RowButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-full bg-[#f2f2f2] hover:bg-divider"
    >
      {children}
    </button>
  );
}
