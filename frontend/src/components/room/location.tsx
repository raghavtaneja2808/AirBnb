import type { ListingDetail } from "@/lib/api/types";
import { LocationMap } from "./location-map";

/** "Where you'll be", with the map. */
export function Location({ listing }: { listing: ListingDetail }) {
  const place = `${listing.city}, ${listing.state}`;

  return (
    <section id="location" className="scroll-mt-20 border-b border-line py-8 sm:py-12">
      <h2 className="text-[22px] leading-[26px] font-medium">Where you&apos;ll be</h2>
      <p className="mt-4 mb-6 text-base leading-5">{place}, India</p>
      <LocationMap lat={listing.lat} lng={listing.lng} label={place} />
      <p className="mt-4 text-muted">
        The circle shows the area. Guests get the exact address after booking.
      </p>
    </section>
  );
}
