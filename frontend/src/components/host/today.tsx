"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";
import { LoadProblem } from "@/components/ui/load-problem";
import { getReservations } from "@/lib/api/hosting";
import { plural } from "@/lib/format";
import { Pills } from "./pills";
import { ReservationCard } from "./reservation-card";
import { isToday, isUpcoming } from "./reservation-dates";

const MOST_CARDS = 12;

/** The first page a host sees: who is here now, and who comes next. */
export function Today() {
  const [chosen, setChosen] = useState(""); // empty until the host clicks a pill
  const query = useQuery({ queryKey: ["reservations"], queryFn: getReservations });
  if (query.isError) return <LoadProblem onRetry={query.refetch} />;
  if (!query.data) return <div className="min-h-[60dvh]" />;

  const today = query.data.filter(isToday);
  const upcoming = query.data.filter(isUpcoming);
  // On a quiet day we start with the upcoming guests.
  const tab = chosen || (today.length > 0 ? "Today" : "Upcoming");
  const reservations = tab === "Today" ? today : upcoming;

  const word = tab === "Today" ? "reservation" : "upcoming reservation";
  let heading = `You have ${plural(reservations.length, word)}`;
  if (reservations.length === 0) heading = "You don't have any reservations";

  return (
    <div className="page-x flex flex-col items-center pt-10 pb-16">
      <Pills options={["Today", "Upcoming"]} chosen={tab} onChoose={setChosen} />
      <h1 className="mt-10 text-center text-[32px] leading-9 font-semibold">{heading}</h1>

      {reservations.length === 0 ? (
        <p className="mt-3 max-w-sm text-center text-base leading-6 text-muted">
          Guests can book your homes as soon as you publish them.{" "}
          <Link href="/become-a-host" className="font-medium text-ink underline">
            Add a home
          </Link>
        </p>
      ) : (
        <ul className="mt-10 flex w-full max-w-[1120px] flex-wrap justify-center gap-6">
          {reservations.slice(0, MOST_CARDS).map((reservation) => (
            <li key={reservation.id} className="w-full max-w-[350px]">
              <ReservationCard reservation={reservation} />
            </li>
          ))}
        </ul>
      )}
      <Link
        href="/hosting/reservations"
        className="mt-10 rounded-lg bg-[#f2f2f2] px-5 py-3 font-medium hover:bg-divider"
      >
        See all reservations
      </Link>
    </div>
  );
}
