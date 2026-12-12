import { InfiniteListingGrid } from "@/components/listing/infinite-listing-grid";
import { ListingRow } from "@/components/listing/listing-row";
import { getListings } from "@/lib/api/listings";

const ROW_CITIES = ["Goa", "Manali", "Udaipur"];
const PAGE_SIZE = 21;

/** The "All" tab: a few popular cities, then every home. */
export default async function HomePage() {
  // Ask for everything at the same time instead of one after another.
  const [firstPage, ...rows] = await Promise.all([
    getListings({ page: 1, page_size: PAGE_SIZE }),
    ...ROW_CITIES.map((city) => getListings({ location: city, page_size: 12 })),
  ]);

  return (
    <>
      {rows.map((row, index) => (
        <ListingRow
          key={ROW_CITIES[index]}
          title={`Popular homes in ${ROW_CITIES[index]}`}
          href={`/s?location=${ROW_CITIES[index]}`}
          listings={row.items}
          eager={index < 2}
        />
      ))}
      <InfiniteListingGrid title="More homes to explore" firstPage={firstPage} pageSize={PAGE_SIZE} />
    </>
  );
}
