"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { FiltersButton } from "@/components/filters/filters-button";
import { getListings } from "@/lib/api/listings";
import type { ListingPage } from "@/lib/api/types";
import { CardSkeleton } from "./card-skeleton";
import { ListingCard } from "./listing-card";

/** Grey cards shown while the next page loads: one full row on the widest screens. */
const PLACEHOLDERS = [1, 2, 3, 4, 5, 6, 7];

type Props = {
  title: string;
  firstPage: ListingPage;
  pageSize: number;
  /** True when the grid is at the top of the page, so its first photos should load at once. */
  eager?: boolean;
};

/** Page 1 arrives with the HTML. Later pages load as the visitor nears the end. */
export function InfiniteListingGrid({ title, firstPage, pageSize, eager = false }: Props) {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isError } = useInfiniteQuery({
    queryKey: ["listings", { pageSize }],
    queryFn: ({ pageParam }) => getListings({ page: pageParam, page_size: pageSize }),
    initialPageParam: 1,
    initialData: { pages: [firstPage], pageParams: [1] },
    getNextPageParam: (last) => (last.page < last.pages ? last.page + 1 : undefined),
  });

  // An invisible marker sits below the grid. When it comes within 600px of the screen,
  // the browser tells us and we load the next page.
  const marker = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!marker.current || !hasNextPage || isFetchingNextPage || isError) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) fetchNextPage();
      },
      { rootMargin: "600px" },
    );
    observer.observe(marker.current);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, isError]);

  const listings = data.pages.flatMap((page) => page.items);

  return (
    <section className="page-x pt-8">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-lg leading-6 font-medium sm:text-xl sm:leading-6">{title}</h2>
        {/* Nothing is searched here yet, so the pop-up starts empty and leads to /s. */}
        <FiltersButton />
      </div>
      <ul className="card-columns grid grid-cols-[repeat(var(--columns),minmax(0,1fr))] gap-x-3 gap-y-6">
        {listings.map((listing, index) => (
          <li key={listing.id}>
            <ListingCard listing={listing} eager={eager && index < 7} />
          </li>
        ))}
        {isFetchingNextPage &&
          PLACEHOLDERS.map((number) => (
            <li key={number}>
              <CardSkeleton />
            </li>
          ))}
      </ul>
      <div ref={marker} />
      {isError && (
        <p className="pt-8 text-center">
          We couldn&apos;t load more homes.{" "}
          <button type="button" className="font-medium underline" onClick={() => fetchNextPage()}>
            Try again
          </button>
        </p>
      )}
    </section>
  );
}
