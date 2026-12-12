import { Medal } from "lucide-react";
import type { ListingDetail } from "@/lib/api/listings";
import { AMENITY_ICONS } from "./amenity-icons";

// The most useful facts about a home, best first.
const AMENITY_HIGHLIGHTS: { slug: string; title: string; text: string }[] = [
  { slug: "pool", title: "Dive right in", text: "Cool off in the pool at the home." },
  { slug: "hot-tub", title: "Soak in the hot tub", text: "Yours to enjoy after a long day out." },
  { slug: "fireplace", title: "Indoor fireplace", text: "A warm place to spend cool evenings." },
  { slug: "self-check-in", title: "Self check-in", text: "Let yourself in whenever you arrive." },
  { slug: "workspace", title: "Dedicated workspace", text: "A desk and wifi, good for working." },
  { slug: "free-parking", title: "Park for free", text: "There is free parking on the premises." },
  {
    slug: "pets-allowed",
    title: "Furry friends welcome",
    text: "Bring your pets along for the stay.",
  },
  { slug: "breakfast", title: "Breakfast included", text: "Start the day without going anywhere." },
];

/** Up to three reasons to like this home, taken from its real host and amenities. */
export function Highlights({ host, amenities }: Pick<ListingDetail, "host" | "amenities">) {
  const slugs = new Set(amenities.map(({ slug }) => slug));
  const highlights = AMENITY_HIGHLIGHTS.filter(({ slug }) => slugs.has(slug)).map((highlight) => ({
    ...highlight,
    Icon: AMENITY_ICONS[highlight.slug],
  }));
  if (host.is_superhost) {
    highlights.unshift({
      slug: "superhost",
      title: `${host.name} is a Superhost`,
      text: "Superhosts are experienced, highly rated hosts.",
      Icon: Medal,
    });
  }
  if (highlights.length === 0) return null;

  return (
    <ul className="space-y-6 border-b border-line py-8">
      {highlights.slice(0, 3).map(({ slug, title, text, Icon }) => (
        <li key={slug} className="flex gap-6">
          <Icon size={24} strokeWidth={1.5} className="mt-1 shrink-0" aria-hidden="true" />
          <div>
            <h3 className="text-base leading-5 font-medium">{title}</h3>
            <p className="mt-1 text-muted">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}
