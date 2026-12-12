import { Star } from "lucide-react";
import type { ListingDetail, ReviewPage } from "@/lib/api/types";
import { plural } from "@/lib/format";
import { AllReviews } from "./all-reviews";
import { Laurels } from "./laurels";
import { ReviewList } from "./review-list";

type Props = { listing: ListingDetail; reviews: ReviewPage };

export function Reviews({ listing, reviews }: Props) {
  const { rating, rating_count, is_guest_favourite } = listing;

  return (
    <section id="reviews" className="scroll-mt-20 border-b border-line py-8 sm:py-12">
      {rating === null ? (
        <h2 className="text-[22px] leading-[26px] font-medium">No reviews yet</h2>
      ) : (
        <>
          <Heading rating={rating} count={rating_count} isFavourite={is_guest_favourite} />
          <StarBars counts={listing.star_counts} isCentred={is_guest_favourite} />
          <ReviewList reviews={reviews.items} className="mt-10 sm:grid-cols-2" />
          {reviews.total > reviews.items.length && (
            <AllReviews listingId={listing.id} total={reviews.total} />
          )}
        </>
      )}
    </section>
  );
}

type HeadingProps = { rating: number; count: number; isFavourite: boolean };

/** The rating: large between laurels for guest favourites, one plain line for other homes. */
function Heading({ rating, count, isFavourite }: HeadingProps) {
  if (!isFavourite) {
    return (
      <h2 className="flex items-center gap-2 text-[22px] leading-[26px] font-medium">
        <Star size={18} className="fill-current" aria-hidden="true" />
        {rating.toFixed(2)} · {plural(count, "review")}
      </h2>
    );
  }
  return (
    <div className="text-center">
      <Laurels className="h-[105px] w-auto sm:h-[132px]">
        <span className="px-1.5 text-[72px] leading-none font-medium tracking-[-2px] sm:text-[100px]">
          {rating.toFixed(2)}
        </span>
      </Laurels>
      <h2 className="pb-2 text-[26px] leading-[30px] font-semibold sm:text-[22px] sm:leading-[26px] sm:font-medium">
        Guest favourite
      </h2>
      <p className="mx-auto max-w-[290px] leading-5 text-muted sm:max-w-[380px] sm:text-lg sm:leading-6">
        One of the most loved homes on Stays, based on {plural(count, "review")}
      </p>
    </div>
  );
}

type StarBarsProps = { counts: number[]; isCentred: boolean };

/** How many guests gave 5 stars, 4 stars and so on. counts[0] is the number of 1-star reviews. */
function StarBars({ counts, isCentred }: StarBarsProps) {
  const total = counts.reduce((sum, count) => sum + count, 0);
  return (
    <div className={`mt-8 max-w-xs ${isCentred ? "mx-auto" : ""}`}>
      <h3 className="text-xs leading-4 font-medium">Overall rating</h3>
      <ol className="mt-2 space-y-1">
        {[5, 4, 3, 2, 1].map((stars) => (
          <li
            key={stars}
            aria-label={`${stars} stars: ${plural(counts[stars - 1], "review")}`}
            className="flex items-center gap-2 text-xs leading-3"
          >
            <span className="w-2">{stars}</span>
            <span className="h-1 flex-1 overflow-hidden rounded-full bg-line">
              <span
                className="block h-full rounded-full bg-ink"
                style={{ width: `${(counts[stars - 1] / total) * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
