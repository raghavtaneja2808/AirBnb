"use client";

import { Search } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef } from "react";
import { describeGuests, type Search as SearchValues } from "@/lib/search";
import { describeDates } from "./describe-dates";
import type { SearchField } from "./search-bar";

type Props = {
  search: SearchValues;
  isVisible: boolean;
  onOpen: (field: SearchField) => void;
  onWidthChange: (width: number) => void;
};

/** The small "Anywhere | Anytime | Add guests" bar. The header draws the white shape behind it. */
export function CompactSearch({ search, isVisible, onOpen, onWidthChange }: Props) {
  const bar = useRef<HTMLDivElement>(null);

  // This bar is as wide as its text, which changes with the search. Tell the header how wide.
  useEffect(() => {
    const element = bar.current;
    if (!element) return;
    const observer = new ResizeObserver(() => onWidthChange(element.offsetWidth));
    observer.observe(element);
    return () => observer.disconnect();
  }, [onWidthChange]);

  const fields: { name: SearchField; text: string }[] = [
    { name: "where", text: search.location ? `Homes in ${search.location}` : "Anywhere" },
    { name: "when", text: describeDates(search) || "Anytime" },
    { name: "who", text: describeGuests(search.guests) || "Add guests" },
  ];

  return (
    <div
      ref={bar}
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
