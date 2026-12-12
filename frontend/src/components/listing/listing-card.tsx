"use client";

import { Heart, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { ListingCardData } from "@/lib/api/types";
import { countNights } from "@/lib/dates";
import { formatPrice, plural } from "@/lib/format";
import { NO_GUESTS, searchParams, type Guests } from "@/lib/search";
import { PhotoCarousel, type CardLayout } from "./photo-carousel";

type Props = {
  listing: ListingCardData;
  /** Load the photo at once. Use it only for cards visible without scrolling. */
  eager?: boolean;
  layout?: CardLayout;
  /** From the search, so the visitor doesn't have to choose them again. */
  guests?: Guests;
};

/**
 * One home. Its link carries the dates on the card and the photo the visitor is looking at, for
 * example /rooms/1599?check_in=2026-12-25&check_out=2026-12-27&photo_id=2480, so the home's page
 * opens with the same stay, price and photo.
 *
 * The home opens in a new tab, so the visitor keeps their place in the list.
 *
 * prefetch={false}: otherwise Next.js would request the page of every visible card in advance.
 */
export function ListingCard({
  listing,
  eager = false,
  layout = "grid",
  guests = NO_GUESTS,
}: Props) {
  const [shown, setShown] = useState(0); // which photo is showing
  const { check_in: checkIn, check_out: checkOut, stay_price: stayPrice } = listing;
  const params = searchParams({ location: "", checkIn, checkOut, guests });
  params.set("photo_id", String(listing.photos[shown].id));
  const href = `/rooms/${listing.id}?${params}`;

  let price = `${formatPrice(listing.nightly_price)} night`;
  if (checkIn && checkOut && stayPrice !== null) {
    const nights = plural(countNights(checkIn, checkOut), "night");
    price = `${formatPrice(stayPrice)} for ${nights}`;
  }

  return (
    <article className="relative">
      <PhotoCarousel
        photos={listing.photos}
        shown={shown}
        onShow={setShown}
        alt={listing.title}
        href={href}
        eager={eager}
        layout={layout}
      />

      {listing.is_guest_favourite && (
        <span className="pointer-events-none absolute top-3 left-3 rounded-full bg-white/80 px-2 py-1.5 text-[11px] leading-[14px] font-semibold sm:px-2.5 sm:text-xs sm:leading-[14px] backdrop-blur-xl">
          Guest favourite
        </span>
      )}
      <Heart
        className="pointer-events-none absolute top-3 right-3 fill-black/50 text-white"
        size={26}
        strokeWidth={2}
        aria-hidden="true"
      />

      <Link href={href} target="_blank" prefetch={false} className="mt-2 block px-1">
        <h3 className="truncate leading-[18px] font-medium">
          {listing.property_type} in {listing.city}
        </h3>
        <p className="mt-0.5 truncate text-[13px] leading-[17px] text-muted">{listing.title}</p>
        {/* The rating moves to a second line when the price is long. Each part starts with a dot,
            and the dot at the start of a line is hidden by pushing it out of the box. */}
        <div className="mt-0.5 overflow-hidden text-[13px] leading-[17px] text-muted">
          <div className="-ml-[11px] flex flex-wrap gap-y-0.5 whitespace-nowrap">
            <p>
              <Dot />
              {price}
            </p>
            {listing.rating !== null && (
              <p className="flex items-center">
                <Dot />
                <Star size={11} className="mr-1 shrink-0 fill-current" aria-hidden="true" />
                <span aria-label={`Rated ${listing.rating} out of 5`}>
                  {listing.rating.toFixed(2)}
                </span>
              </p>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}

function Dot() {
  return (
    <span aria-hidden="true" className="inline-block w-[11px] text-center">
      ·
    </span>
  );
}
