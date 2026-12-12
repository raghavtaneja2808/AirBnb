import type { Metadata } from "next";
import Link from "next/link";
import { ListingCard } from "@/components/listing/listing-card";
import { Pagination } from "@/components/listing/pagination";
import { getListings } from "@/lib/api/listings";
import { plural } from "@/lib/format";
import { guestCount, parseSearch, searchParams as toParams, toUrlParams } from "@/lib/search";

export const metadata: Metadata = { title: "Search homes | Stays" };

const PAGE_SIZE = 18;

export default async function SearchPage({ searchParams }: PageProps<"/s">) {
  const url = toUrlParams(await searchParams);
  const search = parseSearch(url);
  const { location, checkIn, checkOut, guests } = search;
  const page = readPage(url.get("page"));

  const result = await getListings({
    location: location || undefined,
    check_in: checkIn,
    check_out: checkOut,
    guests: Math.max(guestCount(guests), 1),
    page,
    page_size: PAGE_SIZE,
  });

  const homes = plural(result.total, "home");

  function hrefFor(target: number) {
    const params = toParams(search);
    if (target > 1) params.set("page", String(target));
    return `/s?${params}`;
  }

  return (
    <div className="page-x pt-6">
      <h1 className="font-medium">{location ? `${homes} in ${location}` : homes}</h1>

      {result.items.length === 0 ? (
        <div className="py-20 text-center">
          <h2 className="text-[22px] leading-[26px] font-medium">No exact matches</h2>
          <p className="mt-2 text-base text-muted">
            Try changing your dates, number of guests or destination.
          </p>
          <Link
            href="/homes"
            className="mt-6 inline-block rounded-lg border border-ink px-6 py-3 font-medium hover:bg-surface"
          >
            See all homes
          </Link>
        </div>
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
  return Number.isInteger(page) && page >= 1 && page <= 1000 ? page : 1;
}
