"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";
import { LoadProblem } from "@/components/ui/load-problem";
import { getTrips } from "@/lib/api/bookings";
import { todayInIndia } from "@/lib/dates";
import { PastTrip, UpcomingTrip } from "./trip-cards";

/** My Trips: what comes next, where you've been, and what you cancelled. */
export function Trips() {
  const query = useQuery({ queryKey: ["trips"], queryFn: getTrips });
  if (query.isError) return <LoadProblem onRetry={query.refetch} />;
  if (!query.data) return <div className="min-h-[60dvh]" />;

  const today = todayInIndia();
  const booked = query.data.filter((trip) => !trip.is_cancelled);
  const upcoming = booked.filter((trip) => trip.check_out >= today); // the next one first
  const past = booked.filter((trip) => trip.check_out < today).reverse(); // the latest one first
  const cancelled = query.data.filter((trip) => trip.is_cancelled);

  return (
    <div className="page-x">
      <div className="mx-auto min-h-[60dvh] max-w-[1120px] py-10">
        <h1 className="text-[32px] leading-9 font-semibold">Trips</h1>

        {upcoming.length === 0 ? (
          <NoTrips />
        ) : (
          <ul className="mt-8 grid gap-6 md:grid-cols-2">
            {upcoming.map((trip) => (
              <UpcomingTrip key={trip.id} trip={trip} />
            ))}
          </ul>
        )}

        {past.length > 0 && (
          <section className="mt-14">
            <h2 className="text-[22px] leading-[26px] font-semibold">Where you&apos;ve been</h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
              {past.map((trip) => (
                <PastTrip key={trip.id} trip={trip} />
              ))}
            </ul>
          </section>
        )}
        {cancelled.length > 0 && (
          <section className="mt-14">
            <h2 className="text-[22px] leading-[26px] font-semibold">Cancelled reservations</h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
              {cancelled.map((trip) => (
                <PastTrip key={trip.id} trip={trip} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

function NoTrips() {
  return (
    <section className="mt-8 flex flex-col items-center rounded-3xl border border-line px-6 py-14 text-center shadow-float">
      <Image src="/icons/homes.webp" alt="" width={120} height={120} unoptimized />
      <h2 className="mt-4 text-[22px] leading-[26px] font-semibold">No trips booked yet</h2>
      <p className="mt-2 max-w-xs text-base leading-6 text-muted">
        Find a home you like, and your next trip will show up here.
      </p>
      <Link
        href="/"
        className="cta mt-6 rounded-lg px-6 py-3.5 text-base leading-5 font-medium text-white"
      >
        Start searching
      </Link>
    </section>
  );
}
