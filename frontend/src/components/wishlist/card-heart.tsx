"use client";

import { Heart } from "lucide-react";
import type { ListingCardData } from "@/lib/api/types";
import { useWishlist } from "./use-wishlist";

/**
 * The heart in the top corner of a card's photo. It sits next to the photo's link, not inside it,
 * so clicking it saves the home without opening it.
 */
export function CardHeart({ listing }: { listing: ListingCardData }) {
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(listing.id);

  return (
    <button
      type="button"
      onClick={() => toggle(listing)}
      aria-label={saved ? `Remove ${listing.title} from your wishlist` : `Save ${listing.title}`}
      className="absolute top-2.5 right-2.5 p-0.5 transition-[scale] duration-200 hover:scale-110 active:scale-90"
    >
      {/* A new key makes React draw a new heart, which plays the pop animation again. */}
      <Heart
        key={saved ? "saved" : "not-saved"}
        size={26}
        strokeWidth={2}
        className={saved ? "animate-pop-in fill-brand text-white" : "fill-black/50 text-white"}
        aria-hidden="true"
      />
    </button>
  );
}
