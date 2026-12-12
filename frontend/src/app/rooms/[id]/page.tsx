import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Amenities } from "@/components/room/amenities";
import { Availability } from "@/components/room/availability";
import { BookingBar } from "@/components/room/booking-bar";
import { BookingCard } from "@/components/room/booking-card";
import { FeesNote } from "@/components/room/fees-note";
import { Highlights } from "@/components/room/highlights";
import { HostCard } from "@/components/room/host-card";
import { HostLine } from "@/components/room/host-line";
import { Location } from "@/components/room/location";
import { PhotoHeader } from "@/components/room/photo-header";
import { Reviews } from "@/components/room/reviews";
import { RoomSummary } from "@/components/room/room-summary";
import { SectionNav } from "@/components/room/section-nav";
import { StayProvider } from "@/components/room/stay-context";
import { ThingsToKnow } from "@/components/room/things-to-know";
import { ShowMore } from "@/components/ui/show-more";
import { ApiError } from "@/lib/api/client";
import { getBookedNights, getListing, getReviews } from "@/lib/api/listings";
import type { Photo } from "@/lib/api/types";

// Next.js gives a page its URL as promises. For /rooms/123?photo_id=4, id is "123" and
// photo_id is "4".
type Props = {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ photo_id?: string }>;
};

/**
 * Get everything the page needs, or show the "not found" page if there is no such home.
 * generateMetadata and the page both call this. cache() makes them share one set of requests.
 */
const loadRoom = cache(async (idInUrl: string) => {
  const isValidId = /^[1-9]\d{0,15}$/.test(idInUrl); // up to 16 digits
  if (!isValidId) notFound();
  const id = Number(idInUrl);

  try {
    // All at once. For an unknown home every one of these is a 404, whichever answers first.
    const [listing, bookedNights, reviews] = await Promise.all([
      getListing(id),
      getBookedNights(id),
      getReviews(id, 6),
    ]);
    return { listing, bookedNights, reviews };
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) notFound();
    throw error; // anything else shows app/error.tsx
  }
});

/** The title of the browser tab, and what a shared link looks like. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const { listing } = await loadRoom(id);
  return {
    title: `${listing.title} | Stays`,
    description: listing.description.split("\n")[0],
    openGraph: { images: [`${listing.photos[0].url}?w=1200&h=630&fit=crop&q=70`] },
  };
}

export default async function RoomPage({ params, searchParams }: Props) {
  const { id } = await params;
  const { photo_id } = await searchParams;
  const { listing, bookedNights, reviews } = await loadRoom(id);

  return (
    <StayProvider listing={listing} bookedNights={bookedNights}>
      <SectionNav />
      <div className="page-x">
        <div className="mx-auto max-w-[1120px]">
          <PhotoHeader title={listing.title} photos={putFirst(listing.photos, photo_id)} />

          {/* Two columns on large screens: the details, and the booking card beside them. */}
          <div className="relative grid grid-cols-[minmax(0,1fr)] gap-x-24 max-sm:-mx-6 max-sm:-mt-6 max-sm:rounded-t-[24px] max-sm:bg-white max-sm:px-6 lg:grid-cols-[minmax(0,1fr)_372px]">
            <div>
              <RoomSummary listing={listing} />
              <HostLine host={listing.host} />
              <Highlights host={listing.host} amenities={listing.amenities} />
              <ShowMore
                text={listing.description}
                limit={500}
                className="border-b border-line py-8"
              />
              <Amenities amenities={listing.amenities} />
              <Availability />
            </div>
            <div className="hidden lg:block">
              <div className="mt-8 mb-6">
                <FeesNote />
              </div>
              <div className="sticky top-28 mb-12">
                <BookingCard />
              </div>
            </div>
          </div>

          <div className="border-t border-line">
            <Reviews listing={listing} reviews={reviews} />
            <Location listing={listing} />
            <HostCard host={listing.host} listingId={listing.id} />
            <ThingsToKnow listing={listing} />
          </div>
        </div>
      </div>
      <BookingBar />
    </StayProvider>
  );
}

/** Put the photo the visitor clicked on first. The others keep their order. */
function putFirst(photos: Photo[], photoId?: string): Photo[] {
  const chosen = photos.filter((photo) => String(photo.id) === photoId);
  const others = photos.filter((photo) => String(photo.id) !== photoId);
  return [...chosen, ...others];
}
