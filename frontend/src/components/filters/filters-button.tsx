"use client";

import { SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { countFilters, NO_FILTERS, type Filters } from "@/lib/filters";
import { NO_GUESTS, type Search } from "@/lib/search";
import { FiltersDialog } from "./filters-dialog";

// Where nothing has been searched yet, such as the home page.
const NO_SEARCH: Search = { location: "", checkIn: null, checkOut: null, guests: NO_GUESTS };

type Props = {
  /** The search on screen. The pop-up counts homes for this search with the chosen filters. */
  search?: Search;
  /** The filters in the URL now. */
  filters?: Filters;
};

/** The "Filters" pill. A dark border and a small number show that filters are on. */
export function FiltersButton({ search = NO_SEARCH, filters = NO_FILTERS }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  // The choices in the pop-up. They only reach the URL when "Show homes" is pressed.
  const [draft, setDraft] = useState(filters);
  const count = countFilters(filters);

  function open() {
    setDraft(filters); // start from what is in the URL, not from an earlier, unsaved visit
    setIsOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        className={`relative flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 font-medium transition-colors hover:border-ink ${
          count > 0 ? "border-ink bg-surface ring-1 ring-ink" : "border-line"
        }`}
      >
        <SlidersHorizontal size={16} aria-hidden="true" />
        Filters
        {count > 0 && (
          <span className="absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full bg-ink text-[10px] leading-none font-semibold text-white">
            {count}
            <span className="sr-only"> chosen</span>
          </span>
        )}
      </button>
      <FiltersDialog
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        search={search}
        draft={draft}
        onChange={setDraft}
      />
    </>
  );
}
