import type { ListingDetail } from "@/lib/api/listings";
import { plural } from "@/lib/format";

/**
 * House rules, safety and cancellation. The times and the cancellation rule are the same for
 * every home. The rest comes from the home's own data.
 */
export function ThingsToKnow({ listing }: { listing: ListingDetail }) {
  const has = (slug: string) => listing.amenities.some((amenity) => amenity.slug === slug);
  const columns = [
    {
      title: "House rules",
      lines: [
        "Check-in after 2:00 pm",
        "Checkout before 11:00 am",
        `${plural(listing.max_guests, "guest")} maximum`,
        has("pets-allowed") ? "Pets are welcome" : "No pets",
      ],
    },
    {
      title: "Safety",
      lines: [
        has("smoke-alarm") ? "Smoke alarm installed" : "No smoke alarm reported",
        has("first-aid-kit") ? "First aid kit provided" : "No first aid kit reported",
      ],
    },
    {
      title: "Cancellation policy",
      lines: [
        "Free cancellation until the day before check-in.",
        "After that, the stay can't be cancelled.",
      ],
    },
  ];

  return (
    <section className="py-8 sm:py-12">
      <h2 className="text-[22px] leading-[26px] font-medium">Things to know</h2>
      <div className="mt-6 grid gap-8 sm:grid-cols-3">
        {columns.map(({ title, lines }) => (
          <div key={title}>
            <h3 className="text-base leading-5 font-medium">{title}</h3>
            <ul className="mt-3 space-y-2 text-base leading-5">
              {lines.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
