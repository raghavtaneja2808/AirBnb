import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Amenities } from "@/components/room/amenities";
import { Availability } from "@/components/room/availability";
import { BookingBar } from "@/components/room/booking-bar";
import { BookingCard } from "@/components/room/booking-card";
import { FeesNote } from "@/components/room/fees-note";
import { Highlights } from "@/components/room/highlights";
import { HostCard } from "@/components/room/host-card";
import { Laurels } from "@/components/room/laurels";
import { LocationMap } from "@/components/room/location-map";
import { Photos } from "@/components/room/photos";
import { Reviews } from "@/components/room/reviews";
import { SectionNav } from "@/components/room/section-nav";
import { ShareButton } from "@/components/room/share-button";
import { StayProvider } from "@/components/room/stay-context";
import { ThingsToKnow } from "@/components/room/things-to-know";
import { Avatar } from "@/components/ui/avatar";
import { ShowMore } from "@/components/ui/show-more";
import { Stars } from "@/components/ui/stars";
import { ApiError } from "@/lib/api/client";
import { getBookedNights, getListing, getReviews } from "@/lib/api/listings";
import type { Photo } from "@/lib/api/types";
import { plural, timeSince } from "@/lib/format";

/** cache() shares one request between generateMetadata and the page. */
const loadListing = cache(getListing);

function parseId(id: string): number {
  if (!/^[1-9]\d{0,15}$/.test(id)) notFound();
  return Number(id);
}

/** Show the "not found" page when the API says the home doesn't exist. */
function notFoundOn404(error: unknown): never {
  if (error instanceof ApiError && error.status === 404) notFound();
  throw error;
}

export async function generateMetadata({ params }: PageProps<"/rooms/[id]">): Promise<Metadata> {
  const id = parseId((await params).id);
  const listing = await loadListing(id).catch(notFoundOn404);
  return {
    title: `${listing.title} | Stays`,
    description: listing.description.split("\n")[0],
    openGraph: { images: [`${listing.photos[0].url}?w=1200&h=630&fit=crop&q=70`] },
  };
}

export default async function RoomPage({ params, searchParams }: PageProps<"/rooms/[id]">) {
  const id = parseId((await params).id);
  // All at once. For an unknown home every one of these is a 404, whichever answers first.
  const [listing, bookedNights, reviews] = await Promise.all([
    loadListing(id),
    getBookedNights(id),
    getReviews(id, 6),
  ]).catch(notFoundOn404);
  const photos = startWith(listing.photos, (await searchParams).photo_id);
  const place = `${listing.city}, ${listing.state}`;
  const kind =
    listing.room_type === "private_room"
      ? "Private room"
      : `Entire ${listing.property_type.toLowerCase()}`;
  const size = [
    plural(listing.max_guests, "guest"),
    plural(listing.bedrooms, "bedroom"),
    plural(listing.beds, "bed"),
    plural(listing.bathrooms, "bathroom"),
  ].join(" · ");

  return (
    <StayProvider listing={listing} bookedNights={bookedNights}>
      <SectionNav />
      <div className="page-x">
        <div className="mx-auto max-w-[1120px]">
          <div className="hidden items-end justify-between gap-8 pt-6 pb-4 sm:flex">
            <h1 className="text-[26px] leading-[30px] font-medium">{listing.title}</h1>
            <ShareButton
              title={listing.title}
              className="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 font-medium hover:bg-surface"
            />
          </div>

          <div className="relative">
            <Photos photos={photos} title={listing.title} />
            <div className="absolute inset-x-0 top-4 flex justify-between sm:hidden">
              <Link
                href="/homes"
                aria-label="Back to all homes"
                className="grid size-9 place-items-center rounded-full bg-white shadow-float"
              >
                <ChevronLeft size={18} />
              </Link>
              <ShareButton
                title={listing.title}
                className="grid size-9 place-items-center rounded-full bg-white shadow-float"
              />
            </div>
          </div>

          <div className="relative grid grid-cols-[minmax(0,1fr)] gap-x-24 max-sm:-mx-6 max-sm:-mt-6 max-sm:rounded-t-[24px] max-sm:bg-white max-sm:px-6 lg:grid-cols-[minmax(0,1fr)_372px]">
            <div>
              <header className="pt-6 pb-8 max-sm:text-center sm:pt-8">
                {/* The phone layout's title. Only one of the two is ever shown. */}
                <h1 className="mb-2 text-[26px] leading-[30px] font-medium sm:hidden">
                  {listing.title}
                </h1>
                <h2 className="text-base leading-5 max-sm:text-muted sm:text-[22px] sm:leading-[26px] sm:font-medium">
                  {kind} in {place}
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

              <div className="flex items-center gap-6 border-y border-line py-6">
                <Avatar name={listing.host.name} className="size-10 text-base" />
                <div>
                  <p className="text-base leading-5 font-medium">Hosted by {listing.host.name}</p>
                  <p className="mt-0.5 text-muted">
                    {listing.host.is_superhost && "Superhost · "}
                    {timeSince(listing.host.joined_at)} hosting
                  </p>
                </div>
              </div>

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
            <section id="location" className="scroll-mt-20 border-b border-line py-8 sm:py-12">
              <h2 className="text-[22px] leading-[26px] font-medium">Where you&apos;ll be</h2>
              <p className="mt-4 mb-6 text-base leading-5">{place}, India</p>
              <LocationMap lat={listing.lat} lng={listing.lng} label={place} />
              <p className="mt-4 text-muted">
                The circle shows the area. Guests get the exact address after booking.
              </p>
            </section>
            <HostCard host={listing.host} />
            <ThingsToKnow listing={listing} />
          </div>
        </div>
      </div>
      <BookingBar />
    </StayProvider>
  );
}

/** Put the photo the visitor clicked on first. The others keep their order. */
function startWith(photos: Photo[], photoId: string | string[] | undefined): Photo[] {
  const chosen = photos.filter(({ id }) => String(id) === photoId);
  return [...chosen, ...photos.filter((photo) => !chosen.includes(photo))];
}

/** Rating and number of reviews in a bordered strip, with laurels for guest favourites. */
function RatingBanner({
  rating,
  count,
  isFavourite,
}: {
  rating: number;
  count: number;
  isFavourite: boolean;
}) {
  return (
    <a
      href="#reviews"
      className="mt-6 flex items-center justify-center gap-3 rounded-2xl border border-line px-3 py-4 sm:gap-5 sm:px-6 sm:justify-between"
    >
      {isFavourite && (
        <Laurels className="h-9 w-auto">
          <span className="w-20 text-center text-lg leading-[18px] font-medium">Guest favourite</span>
        </Laurels>
      )}
      <span className="hidden flex-1 text-base leading-5 font-medium sm:block">
        {isFavourite
          ? "One of the most loved homes on Stays, according to guests"
          : "Rated by guests who stayed here"}
      </span>
      <span className="text-center">
        <span className="block text-[22px] leading-[26px] font-medium">{rating.toFixed(2)}</span>
        <Stars rating={rating} />
      </span>
      <span className="h-8 w-px bg-line" />
      <span className="text-center">
        <span className="block text-[22px] leading-[26px] font-medium">{count}</span>
        <span className="text-xs leading-4 underline">{count === 1 ? "Review" : "Reviews"}</span>
      </span>
    </a>
  );
}
