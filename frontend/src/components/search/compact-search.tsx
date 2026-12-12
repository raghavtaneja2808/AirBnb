"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import type { Ref } from "react";
import { formatStay } from "@/lib/dates";
import { describeGuests, type Search as SearchValues } from "@/lib/search";
import type { SearchField } from "./search-bar";

type Props = {
  ref: Ref<HTMLDivElement>;
  search: SearchValues;
  isVisible: boolean;
  onOpen: (field: SearchField) => void;
};

/** The small "Anywhere | Anytime | Add guests" bar. The header draws the white shape behind it. */
export function CompactSearch({ ref, search, isVisible, onOpen }: Props) {
  const { checkIn, checkOut, guests, location } = search;
  const fields: { name: SearchField; text: string }[] = [
    { name: "where", text: location ? `Homes in ${location}` : "Anywhere" },
    { name: "when", text: checkIn && checkOut ? formatStay(checkIn, checkOut) : "Anytime" },
    { name: "who", text: describeGuests(guests) || "Add guests" },
  ];

  return (
    <div
      ref={ref}
      inert={!isVisible}
      className={`absolute top-1/2 left-1/2 flex h-12 w-max -translate-1/2 items-center pr-2 pl-3 ${
        isVisible
          ? "[transition:opacity_100ms_linear_150ms]"
          : "opacity-0 [transition:opacity_75ms_linear]"
      }`}
    >
      <Image src="/icons/homes.webp" alt="" width={32} height={32} unoptimized />
      {fields.map(({ name, text }, index) => (
        <button
          key={name}
          type="button"
          onClick={() => onOpen(name)}
          className={`max-w-44 truncate border-line px-4 py-1 font-medium whitespace-nowrap ${
            index > 0 ? "border-l" : "pl-2"
          }`}
        >
          {text}
        </button>
      ))}
      <button
        type="button"
        aria-label="Search"
        onClick={() => onOpen("where")}
        className="grid size-8 place-items-center rounded-full bg-brand-dark text-white"
      >
        <Search size={12} strokeWidth={4} />
      </button>
    </div>
  );
}
