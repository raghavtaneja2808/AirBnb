import { Search as SearchIcon } from "lucide-react";
import { describeGuests, type Search } from "@/lib/search";
import { describeDates } from "./describe-dates";

type Props = { search: Search; onClick: () => void };

/** Phones: the round button at the top of the page. It shows the current search, if there is one. */
export function SearchSheetButton({ search, onClick }: Props) {
  const dates = describeDates(search);
  const guests = describeGuests(search.guests);
  // For example "20–23 Dec · 2 guests". A part that is empty is left out.
  const details = [dates, guests].filter(Boolean).join(" · ");

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-14 w-full items-center justify-center gap-2 rounded-full border border-line bg-white font-medium shadow-search"
    >
      {search.location || details ? (
        <span className="max-w-full truncate px-6 leading-[18px]">
          {search.location ? `Homes in ${search.location}` : "Homes anywhere"}
          <span className="block text-xs font-normal text-muted">
            {details || "Any dates · Add guests"}
          </span>
        </span>
      ) : (
        <>
          <SearchIcon size={14} strokeWidth={3} aria-hidden="true" />
          Start your search
        </>
      )}
    </button>
  );
}
