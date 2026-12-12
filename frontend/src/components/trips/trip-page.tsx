"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { MessageHostButton } from "@/components/messages/message-host-button";
import { LocationMap } from "@/components/room/location-map";
import { LoadProblem } from "@/components/ui/load-problem";
import { getTrip } from "@/lib/api/bookings";
import { formatDay, todayInIndia, type Day } from "@/lib/dates";
import { formatPrice, plural } from "@/lib/format";
import { CancelTrip } from "./cancel-trip";

/** Everything about one booking. `isNew` is true right after checkout. */
export function TripPage({ id, isNew }: { id: string; isNew: boolean }) {
  const query = useQuery({ queryKey: ["trips", id], queryFn: () => getTrip(id), retry: false });
  if (query.isError) return <LoadProblem message={query.error.message} onRetry={query.refetch} />;
  if (!query.data) return <div className="min-h-[60dvh]" />;

  const trip = query.data;
  const canCancel = !trip.is_cancelled && trip.check_in > todayInIndia();

  let title = `Your trip to ${trip.city}`;
  if (isNew) title = `You're going to ${trip.city}!`;
  if (trip.is_cancelled) title = "Reservation cancelled";

  return (
    <div className="page-x">
      <div className="mx-auto grid max-w-[1120px] gap-10 py-8 lg:grid-cols-2 lg:gap-16">
        <div>
          <Link
            href="/trips"
            aria-label="Back to all trips"
            className="grid size-10 place-items-center rounded-full bg-[#f2f2f2] hover:bg-divider"
          >
            <ArrowLeft size={18} />
          </Link>
          {isNew && !trip.is_cancelled && (
            <p className="mt-6 text-base leading-5 font-medium text-[#008a05]">
              Your reservation is confirmed
            </p>
          )}
          <h1 className="mt-2 text-[32px] leading-9 font-semibold">{title}</h1>

          <div className="relative mt-6 aspect-16/9 overflow-hidden rounded-3xl bg-divider">
            <Image
              src={trip.photo}
              alt={trip.listing_title}
              fill
              sizes="(min-width: 1128px) 530px, 100vw"
              className={`object-cover ${trip.is_cancelled ? "grayscale" : ""}`}
            />
          </div>
          <h2 className="mt-5 text-[22px] leading-[26px] font-semibold">{trip.listing_title}</h2>
          <p className="mt-1 text-base leading-5 text-muted">
            {trip.property_type} in {trip.city}, {trip.state} · Hosted by {trip.host_name}
          </p>

          <div className="mt-6 grid grid-cols-2 divide-x divide-line border-y border-line">
            <StayDay label="Check-in" day={trip.check_in} time="After 2:00 pm" />
            <StayDay label="Checkout" day={trip.check_out} time="Before 11:00 am" />
          </div>

          <dl className="divide-y divide-line border-b border-line text-base leading-5">
            <Fact label="Who's coming" value={plural(trip.guest_count, "guest")} />
            <Fact label="Reservation code" value={`ST${String(trip.id).padStart(6, "0")}`} />
            <Fact
              label="Cancellation policy"
              value="Free cancellation until the day before check-in."
            />
          </dl>

          <section className="py-6 text-base leading-5">
            <h2 className="text-[22px] leading-[26px] font-semibold">Payment details</h2>
            <dl className="mt-4 space-y-3">
              <PriceLine
                label={`${plural(trip.nights, "night")} x ${formatPrice(trip.nightly_price)}`}
                paise={trip.nights * trip.nightly_price}
              />
              <PriceLine label="Fees" paise={trip.cleaning_fee + trip.service_fee} />
              <div className="border-t border-line pt-4 font-medium">
                <PriceLine
                  label={trip.is_cancelled ? "Refunded" : "Total"}
                  paise={trip.total_price}
                />
              </div>
            </dl>
          </section>

          {trip.is_listed && (
            <Link
              href={`/rooms/${trip.listing_id}`}
              className="flex items-center justify-between border-t border-line py-5 text-base leading-5 font-medium"
            >
              Show listing <ChevronRight size={20} aria-hidden="true" />
            </Link>
          )}
          <MessageHostButton
            listingId={trip.listing_id}
            className="flex w-full items-center justify-between border-t border-line py-5 text-base leading-5 font-medium disabled:opacity-60"
          >
            Message {trip.host_name} <ChevronRight size={20} aria-hidden="true" />
          </MessageHostButton>
          {canCancel && <CancelTrip trip={trip} />}
        </div>

        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="mb-4 text-[22px] leading-[26px] font-semibold">Getting there</h2>
          <LocationMap lat={trip.lat} lng={trip.lng} label={`${trip.city}, ${trip.state}`} />
        </div>
      </div>
    </div>
  );
}

function StayDay({ label, day, time }: { label: string; day: Day; time: string }) {
  return (
    <div className="py-5 text-base leading-5 last:pl-6">
      <p className="font-medium">{label}</p>
      <p className="mt-2">
        {formatDay(day, { weekday: "short", day: "numeric", month: "short", year: "numeric" })}
      </p>
      <p className="mt-1 text-muted">{time}</p>
    </div>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="py-5">
      <dt className="font-medium">{label}</dt>
      <dd className="mt-1 text-muted">{value}</dd>
    </div>
  );
}

function PriceLine({ label, paise }: { label: string; paise: number }) {
  return (
    <div className="flex justify-between">
      <dt>{label}</dt>
      <dd>{formatPrice(paise)}</dd>
    </div>
  );
}
