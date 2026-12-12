import type { Metadata } from "next";
import Link from "next/link";
import { ListingCard } from "@/components/listing/listing-card";
import { Pagination } from "@/components/listing/pagination";
import { getListingsOnServer } from "@/lib/api/listings";
import { countNights } from "@/lib/dates";
import { guestCount, parseSearch, searchParams as toParams } from "@/lib/search";

export const metadata: Metadata = { title: "Search homes | Stays" };

const PAGE_SIZE = 18;

export default async function SearchPage({ searchParams }: PageProps<"/s">) {
  const url = new URLSearchParams(
    Object.entries(await searchParams).flatMap(([name, value]) =>
      typeof value === "string" ? [[name, value]] : [],
    ),
  );
  const search = parseSearch(url);
  const { location, checkIn, checkOut, guests } = search;
  const page = Math.min(Math.max(Math.trunc(Number(url.get("page"))) || 1, 1), 1000);

  const result = await getListingsOnServer({
    location: location || undefined,
    check_in: checkIn,
    check_out: checkOut,
    guests: Math.max(guestCount(guests), 1),
    page,
    page_size: PAGE_SIZE,
  });

  const nights = checkIn && checkOut ? countNights(checkIn, checkOut) : undefined;
  const homes = `${result.total} ${result.total === 1 ? "home" : "homes"}`;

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
        <ul className="card-columns mt-6 grid gap-x-3 gap-y-8 sm:grid-cols-[repeat(var(--columns),minmax(0,1fr))]">
          {result.items.map((listing, index) => (
            <li key={listing.id}>
              <ListingCard
                listing={listing}
                layout="results"
                eager={index < 6}
                nights={nights}
                query={toParams(search).toString()}
              />
            </li>
          ))}
        </ul>
      )}

      <Pagination page={page} pages={result.pages} hrefFor={hrefFor} />
    </div>
  );
}
