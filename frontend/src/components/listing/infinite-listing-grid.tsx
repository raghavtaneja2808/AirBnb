"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { getListingsInBrowser, type ListingPage } from "@/lib/api/listings";
import { CardSkeleton } from "./card-skeleton";
import { ListingCard } from "./listing-card";

type Props = { firstPage: ListingPage; category?: string; pageSize: number };

/** Page 1 arrives with the HTML. Later pages load as the visitor nears the end. */
export function InfiniteListingGrid({ firstPage, category, pageSize }: Props) {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isError } = useInfiniteQuery({
    queryKey: ["listings", { category, pageSize }],
    queryFn: ({ pageParam }) =>
      getListingsInBrowser({ category, page: pageParam, page_size: pageSize }),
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
      ([entry]) => {
        if (entry.isIntersecting) fetchNextPage();
      },
      { rootMargin: "600px" },
    );
    observer.observe(marker.current);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage, isError]);

  const listings = data.pages.flatMap((page) => page.items);

  return (
    <>
      <ul className="card-columns grid grid-cols-[repeat(var(--columns),minmax(0,1fr))] gap-x-3 gap-y-6">
        {listings.map((listing) => (
          <li key={listing.id}>
            <ListingCard listing={listing} />
          </li>
        ))}
        {isFetchingNextPage &&
          Array.from({ length: 7 }, (_, index) => (
            <li key={index}>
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
    </>
  );
}
