import { InfiniteListingGrid } from "@/components/listing/infinite-listing-grid";
import { ListingRow } from "@/components/listing/listing-row";
import { CategoryStrip } from "@/components/search/category-strip";
import { getListingsOnServer } from "@/lib/api/listings";
import { CATEGORIES } from "@/lib/categories";

const ROW_CITIES = ["Goa", "Manali", "Udaipur"];
const PAGE_SIZE = 21;

export default async function HomePage({ searchParams }: PageProps<"/">) {
  // Ignore categories that don't exist, such as /?category=abc.
  const requested = (await searchParams).category;
  const category = CATEGORIES.find(({ slug }) => slug === requested);

  // Ask for everything at the same time instead of one after another.
  const [firstPage, ...rows] = await Promise.all([
    getListingsOnServer({ category: category?.slug, page: 1, page_size: PAGE_SIZE }),
    ...(category ? [] : ROW_CITIES.map((city) => getListingsOnServer({ location: city, page_size: 12 }))),
  ]);

  return (
    <>
      <CategoryStrip selected={category?.slug} />

      {rows.map((row, index) => (
        <ListingRow
          key={ROW_CITIES[index]}
          title={`Popular homes in ${ROW_CITIES[index]}`}
          listings={row.items}
          eager={index === 0}
        />
      ))}

      <section className="page-x pt-8">
        <h2 className="mb-4 text-lg leading-6 font-medium sm:text-[22px] sm:leading-[26px]">
          {category ? category.label : "More homes to explore"}
        </h2>
        {/* The key starts a fresh grid for each category. */}
        <InfiniteListingGrid
          key={category?.slug ?? "all"}
          firstPage={firstPage}
          category={category?.slug}
          pageSize={PAGE_SIZE}
        />
      </section>
    </>
  );
}
