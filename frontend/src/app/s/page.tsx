import type { Metadata } from "next";
import { FiltersButton } from "@/components/filters/filters-button";
import { ListingCard } from "@/components/listing/listing-card";
import { Pagination } from "@/components/listing/pagination";
import { NoResults } from "@/components/search/no-results";
import { getListings } from "@/lib/api/listings";
import { addFilters, countFilters, parseFilters } from "@/lib/filters";
import { plural } from "@/lib/format";
import { guestCount, parseSearch, searchParams as toParams, toUrlParams } from "@/lib/search";

export const metadata: Metadata = { title: "Search homes | Stays" };

const PAGE_SIZE = 18;

// The part of the URL after the "?". Next.js gives it to the page as a promise.
type Props = { searchParams: Promise<{ [name: string]: string | string[] | undefined }> };

export default async function SearchPage({ searchParams }: Props) {
  const url = toUrlParams(await searchParams);
  const search = parseSearch(url);
  const filters = parseFilters(url);
  const { location, checkIn, checkOut, guests } = search;
  const page = readPage(url.get("page"));

  const result = await getListings(
    {
      location,
      check_in: checkIn,
      check_out: checkOut,
      guests: guestCount(guests),
      page,
      page_size: PAGE_SIZE,
    },
    filters,
  );
  const homes = plural(result.total, "home");

  /** The link to another page of the same search, with the same filters. */
  function hrefFor(target: number) {
    const params = toParams(search);
    addFilters(params, filters);
    if (target > 1) params.set("page", String(target));
    return searchPath(params);
  }

  // The same search without any filters, offered when nothing matches.
  const withoutFilters = countFilters(filters) > 0 ? searchPath(toParams(search)) : null;

  return (
    <div className="page-x pt-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-medium">{location ? `${homes} in ${location}` : homes}</h1>
        <FiltersButton search={search} filters={filters} />
      </div>

      {result.items.length === 0 ? (
        <NoResults withoutFilters={withoutFilters} />
      ) : (
        <ul className="mt-6 grid gap-x-3 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {result.items.map((listing, index) => (
            <li key={listing.id}>
              <ListingCard listing={listing} layout="results" eager={index < 6} guests={guests} />
            </li>
          ))}
        </ul>
      )}

      <Pagination page={page} pages={result.pages} hrefFor={hrefFor} />
    </div>
  );
}

/** The page number in the URL. Anything that isn't a real page number means page 1. */
function readPage(text: string | null): number {
  const page = Number(text);
  if (!Number.isInteger(page) || page < 1 || page > 1000) return 1;
  return page;
}

/** The search page's address, without a stray "?" when nothing was chosen. */
function searchPath(params: URLSearchParams) {
  const text = params.toString();
  return text ? `/s?${text}` : "/s";
}
