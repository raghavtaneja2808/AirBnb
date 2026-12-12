"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { cancelTrip } from "@/lib/api/bookings";
import type { Trip } from "@/lib/api/types";
import { formatStay } from "@/lib/dates";
import { formatPrice } from "@/lib/format";

/** The cancel button, and the pop-up that asks "are you sure?". */
export function CancelTrip({ trip }: { trip: Trip }) {
  const [isAsking, setIsAsking] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const queryClient = useQueryClient();
  const showToast = useToast();

  async function cancel() {
    setIsBusy(true);
    try {
      await cancelTrip(trip.id);
      showToast("Your reservation is cancelled");
      // Load this trip and My Trips again. Both keys start with "trips".
      await queryClient.invalidateQueries({ queryKey: ["trips"] });
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (problem) {
      showToast((problem as Error).message, true);
    }
    setIsBusy(false);
    setIsAsking(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setIsAsking(true)}
        className="w-full rounded-lg border border-ink px-6 py-[13px] text-base leading-5 font-medium hover:bg-surface"
      >
        Cancel reservation
      </button>

      <Dialog
        title="Cancel this reservation?"
        size="small"
        isOpen={isAsking}
        onClose={() => setIsAsking(false)}
      >
        <h2 className="text-center text-[26px] leading-[30px] font-semibold">
          Cancel this reservation?
        </h2>
        <p className="mt-3 text-center text-base leading-6 text-muted">
          {trip.listing_title}, {formatStay(trip.check_in, trip.check_out)}. You get back the full{" "}
          {formatPrice(trip.total_price)}, and other guests can book these dates.
        </p>
        <button
          type="button"
          onClick={cancel}
          disabled={isBusy}
          className="mt-6 h-12 w-full rounded-xl bg-ink text-base font-medium text-white disabled:opacity-60"
        >
          Yes, cancel
        </button>
        <button
          type="button"
          onClick={() => setIsAsking(false)}
          className="mt-2 h-12 w-full rounded-xl text-base font-medium underline hover:bg-surface"
        >
          Keep my reservation
        </button>
      </Dialog>
    </>
  );
}
