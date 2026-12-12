"use client";

import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { PriceDetails } from "@/components/room/price";
import { useStay } from "@/components/room/stay-context";
import { formatStay } from "@/lib/dates";
import { describeGuests } from "@/lib/search";

/** What you are booking: the home, dates, guests and price. */
export function Summary({ homeUrl }: { homeUrl: string }) {
  const { listing, stay, guests, price } = useStay();
  const { checkIn, checkOut } = stay;

  return (
    <aside className="rounded-3xl border border-line p-6 shadow-float">
      <div className="flex gap-4">
        <div className="relative size-[104px] shrink-0 overflow-hidden rounded-2xl bg-divider">
          <Image src={listing.photos[0].url} alt="" fill sizes="104px" className="object-cover" />
        </div>
        <div className="self-center">
          <h2 className="text-base leading-5 font-medium">{listing.title}</h2>
          <p className="mt-1 text-muted">
            {listing.property_type} in {listing.city}
          </p>
          {listing.rating !== null && (
            <p className="mt-1 flex items-center gap-1">
              <Star size={12} className="fill-current" aria-hidden="true" />
              {listing.rating.toFixed(2)} ({listing.rating_count})
              {listing.is_guest_favourite && " · Guest favourite"}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4 border-t border-line pt-6">
        <div className="text-base leading-5">
          <p className="font-medium">Trip details</p>
          <p className="mt-1.5">{checkIn && checkOut ? formatStay(checkIn, checkOut) : "No dates"}</p>
          <p className="mt-1">{describeGuests(guests)}</p>
        </div>
        <Link
          href={homeUrl}
          className="rounded-lg bg-[#f2f2f2] px-3 py-2 font-medium hover:bg-divider"
        >
          Change
        </Link>
      </div>

      {price && (
        <div className="mt-6 border-t border-line pt-6">
          <h3 className="mb-4 text-base leading-5 font-medium">Price details</h3>
          <PriceDetails />
        </div>
      )}
    </aside>
  );
}
