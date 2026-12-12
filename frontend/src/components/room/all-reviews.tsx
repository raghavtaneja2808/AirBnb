"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { getReviews } from "@/lib/api/listings";
import { plural } from "@/lib/format";
import { ReviewList } from "./review-list";

const MOST_SHOWN = 50; // the API's limit per request

/** The "Show all 9 reviews" button. The other reviews load only when it is pressed. */
export function AllReviews({ listingId, total }: { listingId: number; total: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const { data, isError, refetch } = useQuery({
    queryKey: ["reviews", listingId],
    queryFn: () => getReviews(listingId, MOST_SHOWN),
    enabled: isOpen,
  });

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="mt-10 w-full rounded-xl bg-[#f2f2f2] px-6 py-3.5 text-base leading-5 font-medium hover:bg-divider sm:w-auto"
      >
        Show all {total} reviews
      </button>
      <Dialog title="Reviews" isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <h2 className="mb-8 text-[26px] leading-[30px] font-medium">
          {total > MOST_SHOWN
            ? `Latest ${MOST_SHOWN} of ${total} reviews`
            : plural(total, "review")}
        </h2>
        {data && <ReviewList reviews={data.items} />}
        {isError && (
          <p>
            We couldn&apos;t load the reviews.{" "}
            <button type="button" className="font-medium underline" onClick={() => refetch()}>
              Try again
            </button>
          </p>
        )}
        {!data && !isError && <div className="h-40 animate-pulse rounded-xl bg-surface" />}
      </Dialog>
    </>
  );
}
