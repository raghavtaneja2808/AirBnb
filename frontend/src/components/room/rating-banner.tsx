import { Stars } from "@/components/ui/stars";
import { Laurels } from "./laurels";

type Props = { rating: number; count: number; isFavourite: boolean };

/** Rating and number of reviews in a bordered strip, with laurels for guest favourites. */
export function RatingBanner({ rating, count, isFavourite }: Props) {
  return (
    <a
      href="#reviews"
      className="mt-6 flex items-center justify-center gap-3 rounded-2xl border border-line px-3 py-4 sm:gap-5 sm:px-6 sm:justify-between"
    >
      {isFavourite && (
        <Laurels className="h-9 w-auto">
          <span className="w-20 text-center text-lg leading-[18px] font-medium">Guest favourite</span>
        </Laurels>
      )}
      <span className="hidden flex-1 text-base leading-5 font-medium sm:block">
        {isFavourite
          ? "One of the most loved homes on Stays, according to guests"
          : "Rated by guests who stayed here"}
      </span>
      <span className="text-center">
        <span className="block text-[22px] leading-[26px] font-medium">{rating.toFixed(2)}</span>
        <Stars rating={rating} />
      </span>
      <span className="h-8 w-px bg-line" />
      <span className="text-center">
        <span className="block text-[22px] leading-[26px] font-medium">{count}</span>
        <span className="text-xs leading-4 underline">{count === 1 ? "Review" : "Reviews"}</span>
      </span>
    </a>
  );
}
