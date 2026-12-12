import { Heart, Star } from "lucide-react";
import Link from "next/link";
import type { ListingCardData } from "@/lib/api/listings";
import { formatPrice } from "@/lib/format";
import { PhotoCarousel, type CardLayout } from "./photo-carousel";

/**
 * prefetch={false}: otherwise Next.js would request the page of every visible card in advance.
 *
 * `eager` loads the photo at once. Use it only for cards visible without scrolling.
 */
export function ListingCard({
  listing,
  eager = false,
  layout = "grid",
  nights,
  query,
}: {
  listing: ListingCardData;
  eager?: boolean;
  layout?: CardLayout;
  /** The length of the searched stay, so the card can show its total price. */
  nights?: number;
  /** The search, carried to the listing page so the dates are already filled in. */
  query?: string;
}) {
  const href = `/rooms/${listing.id}${query ? `?${query}` : ""}`;

  return (
    <article className="relative">
      <PhotoCarousel
        photos={listing.photos}
        alt={listing.title}
        href={href}
        eager={eager}
        layout={layout}
      />

      {listing.is_guest_favourite && (
        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-white/80 px-2.5 py-1.5 text-[11px] leading-[13px] font-semibold backdrop-blur-xl">
          Guest favourite
        </span>
      )}
      <Heart
        className="pointer-events-none absolute top-3 right-3 fill-black/50 text-white"
        size={24}
        strokeWidth={2}
        aria-hidden="true"
      />

      <Link href={href} prefetch={false} className="mt-2 block px-1">
        <h3 className="truncate text-[13px] leading-4 font-medium">
          {listing.property_type} in {listing.city}
        </h3>
        <p className="mt-0.5 truncate text-xs leading-4 text-muted">{listing.title}</p>
        <p className="mt-0.5 flex items-center gap-1 text-xs leading-4 whitespace-nowrap text-muted">
          <span>
            {listing.stay_price !== null && nights
              ? `${formatPrice(listing.stay_price)} for ${nights} ${nights > 1 ? "nights" : "night"}`
              : `${formatPrice(listing.nightly_price)} night`}
          </span>
          {listing.rating !== null && (
            <>
              <span aria-hidden="true">·</span>
              <Star size={10} className="fill-current" aria-hidden="true" />
              <span aria-label={`Rated ${listing.rating} out of 5`}>
                {listing.rating.toFixed(2)}
              </span>
            </>
          )}
        </p>
      </Link>
    </article>
  );
}
