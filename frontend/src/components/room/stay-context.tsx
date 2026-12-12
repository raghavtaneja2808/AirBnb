"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { getQuote } from "@/lib/api/listings";
import type { ListingDetail, Price } from "@/lib/api/types";
import type { Day } from "@/lib/dates";
import { fitGuests, parseSearch, searchParams, type Guests } from "@/lib/search";
import type { Stay } from "@/lib/stay-rules";

type StayContextValue = {
  listing: ListingDetail;
  bookedNights: Set<Day>;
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

type Props = { listing: ListingDetail; bookedNights: Day[]; children: ReactNode };

/**
 * Shares the chosen dates and guests with the calendar, the booking card and the two bars.
 *
 * The choice lives in React state, because the URL alone updates too slowly and loses quick taps.
 * It starts from the URL and is written back to it, so a refresh or a shared link shows the same
 * stay.
 */
export function StayProvider({ listing, bookedNights, children }: Props) {
  const urlParams = useSearchParams();
  const [choice, setChoice] = useState(() => readChoice(urlParams, listing));
  const { stay, guests } = choice;
  const { checkIn, checkOut } = stay;
  const hasDates = checkIn !== null && checkOut !== null;

  // The Back and Forward buttons can change the URL while this page stays open.
  useEffect(() => {
    function readUrl() {
      setChoice(readChoice(new URLSearchParams(window.location.search), listing));
    }
    window.addEventListener("popstate", readUrl);
    return () => window.removeEventListener("popstate", readUrl);
  }, [listing]);

  /** Remember a new choice, and write it to the URL without loading the page again. */
  function choose(newStay: Stay, newGuests: Guests) {
    setChoice({ stay: newStay, guests: newGuests });

    const newParams = searchParams({ location: "", ...newStay, guests: newGuests });
    const photoId = urlParams.get("photo_id");
    if (photoId) newParams.set("photo_id", photoId);
    const newUrl = newParams.size > 0 ? `?${newParams}` : window.location.pathname;
    window.history.replaceState(null, "", newUrl);
  }

  // Ask the server for the price each time the dates change.
  const quote = useQuery({
    queryKey: ["quote", listing.id, checkIn, checkOut],
    queryFn: () => getQuote(listing.id, checkIn!, checkOut!), // only runs when there are dates
    enabled: hasDates,
    placeholderData: keepPreviousData, // keep showing the old price while the new one loads
    retry: false,
  });

  let price: Price | undefined;
  let priceError: string | undefined;
  let isLoadingPrice = false;
  if (hasDates) {
    if (quote.isError) priceError = quote.error.message;
    else price = quote.data;
    // Placeholder data is the price of the dates chosen before these.
    isLoadingPrice = quote.isPending || quote.isPlaceholderData;
  }

  return (
    <StayContext
      value={{
        listing,
        bookedNights: new Set(bookedNights),
        petsAllowed: allowsPets(listing),
        stay,
        setStay: (newStay) => choose(newStay, guests),
        guests,
        setGuests: (newGuests) => choose(stay, newGuests),
        price,
        isLoadingPrice,
        priceError,
      }}
    >
      {children}
    </StayContext>
  );
}

/** Lets any component inside StayProvider read and change the stay. */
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

function allowsPets(listing: ListingDetail): boolean {
  return listing.amenities.some((amenity) => amenity.slug === "pets-allowed");
}
