import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Checkout } from "@/components/checkout/checkout";
import { StayProvider } from "@/components/room/stay-context";
import { ApiError } from "@/lib/api/client";
import { getListing } from "@/lib/api/listings";
import type { ListingDetail } from "@/lib/api/types";

export const metadata: Metadata = { title: "Confirm and pay | Stays" };

type Props = { params: Promise<{ id: string }> };

/**
 * Checkout, such as /book/123?check_in=2026-12-20&check_out=2026-12-22&adults=2. StayProvider
 * reads the dates and guests from the URL and asks for the price, as on the home's own page.
 */
export default async function BookPage({ params }: Props) {
  const { id } = await params;
  let listing: ListingDetail;
  try {
    listing = await getListing(Number(id));
  } catch (error) {
    const isWrongId = error instanceof ApiError && error.status < 500;
    if (isWrongId) notFound();
    throw error;
  }

  return (
    <StayProvider listing={listing} bookedNights={[]}>
      <Checkout />
    </StayProvider>
  );
}
