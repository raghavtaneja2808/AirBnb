"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { LoadProblem } from "@/components/ui/load-problem";
import { getReservations } from "@/lib/api/hosting";
import type { Reservation } from "@/lib/api/types";
import { formatDay } from "@/lib/dates";
import { formatPrice, plural } from "@/lib/format";
import { Pills } from "./pills";
import { describeVisit, isCompleted, isToday, isUpcoming } from "./reservation-dates";

const TABS = ["Upcoming", "Completed", "Cancelled", "All"];

/** Every booking of the host's homes, in a table. */
export function Reservations() {
  const [tab, setTab] = useState("Upcoming");
  const query = useQuery({ queryKey: ["reservations"], queryFn: getReservations });
  if (query.isError) return <LoadProblem onRetry={query.refetch} />;
  if (!query.data) return <div className="min-h-[60dvh]" />;

  let reservations = query.data;
  if (tab === "Upcoming") reservations = query.data.filter((r) => isToday(r) || isUpcoming(r));
  if (tab === "Completed") reservations = query.data.filter(isCompleted).reverse(); // newest first
  if (tab === "Cancelled") reservations = query.data.filter((r) => r.is_cancelled);

  return (
    <div className="page-x py-10">
      <h1 className="text-[32px] leading-9 font-semibold">Reservations</h1>
      <div className="mt-6">
        <Pills options={TABS} chosen={tab} onChoose={setTab} />
      </div>

      {reservations.length === 0 ? (
        <p className="py-24 text-center text-base text-muted">No reservations here.</p>
      ) : (
        // On narrow screens the table scrolls sideways inside this box.
        <div className="mt-8 overflow-x-auto">
          <table className="w-full min-w-[900px] text-left">
            <thead>
              <tr className="border-b border-line">
                <Heading text="Status" />
                <Heading text="Guests" />
                <Heading text="Check-in" />
                <Heading text="Checkout" />
                <Heading text="Listing" />
                <Heading text="You earn" />
              </tr>
            </thead>
            <tbody>
              {reservations.map((reservation) => (
                <Row key={reservation.id} reservation={reservation} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Heading({ text }: { text: string }) {
  return <th className="py-4 pr-6 text-xs leading-4 font-medium">{text}</th>;
}

function Row({ reservation }: { reservation: Reservation }) {
  let status = "Completed";
  if (isUpcoming(reservation)) status = "Upcoming";
  if (isToday(reservation)) status = "Staying now";
  if (reservation.is_cancelled) status = "Cancelled";

  return (
    <tr className="border-b border-divider align-top [&>td]:py-5 [&>td]:pr-6">
      <td className="font-medium">
        {status}
        {status === "Staying now" && (
          <p className="mt-0.5 font-normal text-muted">{describeVisit(reservation)}</p>
        )}
      </td>
      <td>
        <p className="font-medium">{reservation.guest_name}</p>
        <p className="mt-0.5 text-muted">{plural(reservation.guest_count, "guest")}</p>
      </td>
      <td className="whitespace-nowrap">{longDay(reservation.check_in)}</td>
      <td className="whitespace-nowrap">
        {longDay(reservation.check_out)}
        <p className="mt-0.5 text-muted">{plural(reservation.nights, "night")}</p>
      </td>
      <td className="max-w-[240px]">{reservation.listing_title}</td>
      <td className="font-medium">{formatPrice(reservation.payout)}</td>
    </tr>
  );
}

/** "20 Dec 2026" */
function longDay(day: string): string {
  return formatDay(day, { day: "numeric", month: "short", year: "numeric" });
}
