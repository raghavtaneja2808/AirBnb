"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { getListings } from "@/lib/api/listings";
import { addFilters, countFilters, NO_FILTERS, type Filters } from "@/lib/filters";
import { plural } from "@/lib/format";
import { guestCount, searchParams, type Search } from "@/lib/search";

type Props = {
  search: Search;
  draft: Filters;
  onChange: (filters: Filters) => void;
  onDone: () => void;
};

/** "Clear all" on the left, and on the right a button that says how many homes match. */
export function FiltersFooter({ search, draft, onChange, onDone }: Props) {
  const router = useRouter();

  // Ask the search API for one card only: we just need its total.
  const matches = useQuery({
    queryKey: ["listing-count", search, draft],
    queryFn: () =>
      getListings(
        {
          location: search.location,
          check_in: search.checkIn,
          check_out: search.checkOut,
          guests: guestCount(search.guests),
          page_size: 1,
        },
        draft,
      ),
    // While a new number loads, keep showing the last one instead of flashing empty.
    placeholderData: keepPreviousData,
  });

  function showHomes() {
    // The new URL has no page number, so the results start again at page 1.
    const params = searchParams(search);
    addFilters(params, draft);
    router.push(`/s?${params}`);
    onDone();
  }

  const total = matches.data?.total;
  return (
    <div className="flex items-center justify-between gap-4">
      <button
        type="button"
        onClick={() => onChange(NO_FILTERS)}
        disabled={countFilters(draft) === 0}
        className="-ml-2.5 rounded-lg px-2.5 py-2.5 text-base leading-5 font-medium underline hover:bg-surface disabled:text-line disabled:hover:bg-transparent"
      >
        Clear all
      </button>
      <button
        type="button"
        onClick={showHomes}
        className="min-w-40 rounded-lg bg-ink px-6 py-3.5 text-base leading-5 font-medium text-white transition-[scale] active:scale-97"
      >
        {total === undefined ? "Show homes" : `Show ${plural(total, "home")}`}
      </button>
    </div>
  );
}
