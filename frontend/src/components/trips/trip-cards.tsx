import Image from "next/image";
import Link from "next/link";
import type { Trip } from "@/lib/api/types";
import { countNights, formatStay, todayInIndia } from "@/lib/dates";
import { plural } from "@/lib/format";

/** A large card for a trip that is still to come. */
export function UpcomingTrip({ trip }: { trip: Trip }) {
  const today = todayInIndia();
  const daysLeft = countNights(today, trip.check_in);
  let when = "You're there now";
  if (daysLeft === 0) when = "Starts today";
  if (daysLeft === 1) when = "Starts tomorrow";
  if (daysLeft > 1) when = `In ${plural(daysLeft, "day")}`;

  return (
    <li>
      <Link
        href={`/trips/${trip.id}`}
        className="group block overflow-hidden rounded-3xl bg-white shadow-panel"
      >
        <div className="relative aspect-16/9 overflow-hidden bg-divider">
          <Image
            src={trip.photo}
            alt=""
            fill
            loading="eager"
            sizes="(min-width: 950px) 550px, 100vw"
            className="object-cover transition-[scale] duration-450 ease-spring pointer-fine:group-hover:scale-103"
          />
          <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1.5 font-medium shadow-float">
            {when}
          </span>
        </div>
        <div className="p-6">
          <h2 className="text-[22px] leading-[26px] font-semibold">{trip.city}</h2>
          <p className="mt-1 text-base leading-5">{formatStay(trip.check_in, trip.check_out)}</p>
          <p className="mt-1 text-muted">
            {trip.listing_title} · Hosted by {trip.host_name}
          </p>
        </div>
      </Link>
    </li>
  );
}

/** A small row for a finished or cancelled trip. */
export function PastTrip({ trip }: { trip: Trip }) {
  return (
    <li>
      <Link
        href={`/trips/${trip.id}`}
        className="-m-2 flex items-center gap-4 rounded-2xl p-2 hover:bg-surface"
      >
        <div className="relative size-[72px] shrink-0 overflow-hidden rounded-xl bg-divider">
          <Image src={trip.photo} alt="" fill sizes="72px" className="object-cover" />
        </div>
        <div>
          <h3 className="text-base leading-5 font-medium">{trip.city}</h3>
          <p className="mt-0.5 text-muted">Hosted by {trip.host_name}</p>
          <p className="mt-0.5 text-muted">{formatStay(trip.check_in, trip.check_out)}</p>
        </div>
      </Link>
    </li>
  );
}
