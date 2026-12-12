import type { ListingDetail } from "@/lib/api/types";
import { plural } from "@/lib/format";
import { RatingBanner } from "./rating-banner";

/** What kind of home it is, where it is, how big it is and how guests rate it. */
export function RoomSummary({ listing }: { listing: ListingDetail }) {
  let kind = `Entire ${listing.property_type.toLowerCase()}`;
  if (listing.room_type === "private_room") kind = "Private room";

  const size = [
    plural(listing.max_guests, "guest"),
    plural(listing.bedrooms, "bedroom"),
    plural(listing.beds, "bed"),
    plural(listing.bathrooms, "bathroom"),
  ].join(" · ");

  return (
    <header className="pt-6 pb-8 max-sm:text-center sm:pt-8">
      {/* The phone layout's title. PhotoHeader has the other one. Only one is ever shown. */}
      <h1 className="mb-2 text-[26px] leading-[30px] font-medium sm:hidden">{listing.title}</h1>
      <h2 className="text-base leading-5 max-sm:text-muted sm:text-[22px] sm:leading-[26px] sm:font-medium">
        {kind} in {listing.city}, {listing.state}
      </h2>
      <p className="mt-1 text-base leading-5 max-sm:text-sm max-sm:text-muted">{size}</p>
      {listing.rating !== null && (
        <RatingBanner
          rating={listing.rating}
          count={listing.rating_count}
          isFavourite={listing.is_guest_favourite}
        />
      )}
    </header>
  );
}
