"use client";

import { Heart } from "lucide-react";
import { useStay } from "@/components/room/stay-context";
import type { ListingCardData } from "@/lib/api/types";
import { useWishlist } from "./use-wishlist";

/** "Save" next to "Share" on a home's page. It shares its hearts with the cards. */
export function SaveButton({ className }: { className: string }) {
  const { listing } = useStay();
  const { isSaved, toggle } = useWishlist();
  const saved = isSaved(listing.id);

  // The page of a home already has everything its card shows. Without dates there is no stay
  // price. After saving, the wishlist reloads from the server with the real card.
  const card: ListingCardData = {
    ...listing,
    check_in: null,
    check_out: null,
    stay_price: null,
  };

  return (
    <button
      type="button"
      onClick={() => toggle(card)}
      aria-label={saved ? "Remove this home from your wishlist" : "Save this home"}
      className={className}
    >
      {/* A new key makes React draw a new heart, which plays the pop animation again. */}
      <Heart
        key={saved ? "saved" : "not-saved"}
        size={16}
        className={saved ? "animate-pop-in fill-brand text-brand" : ""}
        aria-hidden="true"
      />
      <span className="max-sm:sr-only">{saved ? "Saved" : "Save"}</span>
    </button>
  );
}
