"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccount } from "@/components/account/account-provider";
import { useStay } from "@/components/room/stay-context";
import { createBooking } from "@/lib/api/bookings";
import { formatPrice } from "@/lib/format";
import { guestCount } from "@/lib/search";
import { StepCard } from "./step-card";

/** The last step: the rules, and the button that makes the booking. */
export function ConfirmStep({ homeUrl }: { homeUrl: string }) {
  const { user } = useAccount();
  const { listing, stay, guests, price, priceError, isLoadingPrice } = useStay();
  // Made once, when this page opens. If the same booking arrives twice, the backend sees the same
  // key and doesn't book again.
  const [requestKey] = useState(() => crypto.randomUUID());
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const queryClient = useQueryClient();

  const { checkIn, checkOut } = stay;
  const problem = error || priceError;

  async function confirm() {
    if (!checkIn || !checkOut || !price) return;
    setIsBusy(true);
    setError("");
    try {
      const booking = await createBooking({
        listing_id: listing.id,
        check_in: checkIn,
        check_out: checkOut,
        guest_count: guestCount(guests),
        expected_total: price.total_price,
        request_key: requestKey,
      });
      queryClient.removeQueries({ queryKey: ["trips"] }); // so My Trips loads the new one
      // replace: the Back button should not return to a finished checkout.
      router.replace(`/trips/${booking.id}?new=1`);
    } catch (reason) {
      setError((reason as Error).message);
      queryClient.invalidateQueries({ queryKey: ["quote"] }); // the price may have changed
      setIsBusy(false);
    }
  }

  return (
    <StepCard title="Review your reservation">
      <p className="text-base leading-6">
        <strong className="font-medium">Free cancellation</strong> until the day before check-in.
        After that, the stay can&apos;t be cancelled.
      </p>
      <p className="mt-3 text-base leading-6 text-muted">
        Please treat your host&apos;s home like your own, and follow the house rules.
      </p>

      {problem && (
        <p role="alert" className="mt-4 text-[#c13515]">
          {problem}{" "}
          <Link href={homeUrl} className="font-medium underline">
            Change your dates
          </Link>
        </p>
      )}
      {!checkIn && (
        <p className="mt-4">
          You haven&apos;t chosen any dates yet.{" "}
          <Link href={homeUrl} className="font-medium underline">
            Choose dates
          </Link>
        </p>
      )}

      <button
        type="button"
        onClick={confirm}
        disabled={!user || !price || isLoadingPrice || isBusy}
        className="cta mt-6 h-12 w-full rounded-xl text-base leading-5 font-medium text-white disabled:bg-none disabled:bg-line"
      >
        {isBusy ? "Booking…" : "Confirm and pay"}
        {price && !isBusy && ` ${formatPrice(price.total_price)}`}
      </button>
    </StepCard>
  );
}
