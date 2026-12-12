import Image from "next/image";
import { Avatar } from "@/components/ui/avatar";
import type { Reservation } from "@/lib/api/types";
import { formatStay } from "@/lib/dates";
import { describeVisit } from "./reservation-dates";

/** One booking on the Today page. */
export function ReservationCard({ reservation }: { reservation: Reservation }) {
  const { check_in, check_out, guest_name, guest_count, photo, listing_title } = reservation;

  return (
    <article className="flex h-full flex-col items-center rounded-3xl bg-white p-6 text-center shadow-panel">
      <p className="text-xs leading-4 font-medium">{formatStay(check_in, check_out)}</p>
      <div className="mt-5 flex items-center">
        <Avatar name={guest_name} className="z-10 size-14 text-xl ring-2 ring-white" />
        {guest_count > 1 && (
          <span className="-ml-3 grid size-14 place-items-center rounded-full bg-divider text-base font-medium">
            +{guest_count - 1}
          </span>
        )}
      </div>
      <h3 className="mt-5 text-lg leading-[22px] font-medium">{describeVisit(reservation)}</h3>
      <p className="mt-auto flex items-center gap-2 pt-5 text-left text-muted">
        <span className="relative size-8 shrink-0 overflow-hidden rounded-lg bg-divider">
          <Image src={photo} alt="" fill sizes="32px" className="object-cover" />
        </span>
        <span className="line-clamp-1">{listing_title}</span>
      </p>
    </article>
  );
}
