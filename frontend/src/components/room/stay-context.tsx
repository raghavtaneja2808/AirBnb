"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getQuote } from "@/lib/api/listings";
import type { ListingDetail, Price } from "@/lib/api/types";
import type { Day } from "@/lib/dates";
import { fitGuests, parseSearch, searchParams, type Guests } from "@/lib/search";
import type { Stay } from "@/lib/stay-rules";

type StayContextValue = {
  listing: ListingDetail;
  bookedNights: ReadonlySet<Day>;
  petsAllowed: boolean;
  stay: Stay;
  setStay: (stay: Stay) => void;
  guests: Guests;
  setGuests: (guests: Guests) => void;
  /** The price of the chosen dates, from the server. Undefined until both dates are chosen. */
  price: Price | undefined;
  isLoadingPrice: boolean;
  /** Why the chosen dates can't be booked, for example because someone just took them. */
  priceError: string | undefined;
};

const StayContext = createContext<StayContextValue | null>(null);

/**
 * Shares the chosen dates and guests with the calendar, the booking card and the two bars.
 *
 * Every choice is also written to the URL, so a refresh or a shared link shows the same stay.
 */
export function StayProvider({
  listing,
  bookedNights,
  children,
}: {
  listing: ListingDetail;
  bookedNights: Day[];
  children: ReactNode;
}) {
  const params = new URLSearchParams(useSearchParams());
  const [{ stay, guests }, setChoice] = useState(() => readChoice(params, listing));
  const booked = useMemo(() => new Set(bookedNights), [bookedNights]);
  const { checkIn, checkOut } = stay;
  const hasDates = checkIn !== null && checkOut !== null;

  const quote = useQuery({
    queryKey: ["quote", listing.id, checkIn, checkOut],
    queryFn: () => getQuote(listing.id, checkIn!, checkOut!),
    enabled: hasDates,
    placeholderData: keepPreviousData, // keep showing the old price while the new one loads
    retry: false,
  });

  // The Back and Forward buttons can change the URL while this page stays open.
  useEffect(() => {
    const readUrl = () =>
      setChoice(readChoice(new URLSearchParams(window.location.search), listing));
    window.addEventListener("popstate", readUrl);
    return () => window.removeEventListener("popstate", readUrl);
  }, [listing]);

  function choose(next: { stay: Stay; guests: Guests }) {
    setChoice(next);
    const query = searchParams({ location: "", ...next.stay, guests: next.guests });
    const photoId = params.get("photo_id");
    if (photoId) query.set("photo_id", photoId);
    // Changes the URL without loading the page again.
    window.history.replaceState(null, "", query.size ? `?${query}` : window.location.pathname);
  }

  return (
    <StayContext
      value={{
        listing,
        bookedNights: booked,
        petsAllowed: allowsPets(listing),
        stay,
        setStay: (next) => choose({ stay: next, guests }),
        guests,
        setGuests: (next) => choose({ stay, guests: next }),
        price: hasDates && !quote.isError ? quote.data : undefined,
        // Placeholder data is the price of the dates chosen before these.
        isLoadingPrice: hasDates && (quote.isPending || quote.isPlaceholderData),
        priceError: hasDates ? quote.error?.message : undefined,
      }}
    >
      {children}
    </StayContext>
  );
}

export function useStay(): StayContextValue {
  const value = useContext(StayContext);
  if (!value) throw new Error("useStay must be used inside StayProvider");
  return value;
}

/** The stay in the URL, with the guests changed to fit this home. */
function readChoice(params: URLSearchParams, listing: ListingDetail) {
  const { checkIn, checkOut, guests } = parseSearch(params);
  return {
    stay: { checkIn, checkOut },
    guests: fitGuests(guests, listing.max_guests, allowsPets(listing)),
  };
}

function allowsPets({ amenities }: ListingDetail): boolean {
  return amenities.some(({ slug }) => slug === "pets-allowed");
}
