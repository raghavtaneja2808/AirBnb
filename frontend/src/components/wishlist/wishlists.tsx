"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { ListingCard } from "@/components/listing/listing-card";
import { LoadProblem } from "@/components/ui/load-problem";
import { useWishlist } from "./use-wishlist";

/** The homes you saved with a heart. NeedsLogin makes sure that someone is logged in. */
export function Wishlists() {
  const { query } = useWishlist();
  if (query.isError) return <LoadProblem onRetry={query.refetch} />;
  if (!query.data) return <div className="min-h-[60dvh]" />; // still loading

  return (
    <div className="page-x">
      <div className="min-h-[60dvh] py-10">
        <h1 className="text-[32px] leading-9 font-semibold">Wishlists</h1>

        {query.data.length === 0 ? (
          <NoSavedHomes />
        ) : (
          <ul className="mt-8 grid gap-x-3 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {query.data.map((listing, index) => (
              <li key={listing.id}>
                <ListingCard listing={listing} layout="results" eager={index < 6} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function NoSavedHomes() {
  return (
    <section className="mx-auto mt-8 flex max-w-[560px] flex-col items-center rounded-3xl border border-line px-6 py-14 text-center shadow-float">
      <Heart size={40} strokeWidth={1.5} aria-hidden="true" />
      <h2 className="mt-4 text-[22px] leading-[26px] font-semibold">No saved homes yet</h2>
      <p className="mt-2 max-w-xs text-base leading-6 text-muted">
        As you search, tap the heart on a home you like. It will show up here.
      </p>
      <Link
        href="/"
        className="cta mt-6 rounded-lg px-6 py-3.5 text-base leading-5 font-medium text-white"
      >
        Start exploring
      </Link>
    </section>
  );
}
