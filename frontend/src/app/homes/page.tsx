import type { Metadata } from "next";
import { InfiniteListingGrid } from "@/components/listing/infinite-listing-grid";
import { getListingsOnServer } from "@/lib/api/listings";

export const metadata: Metadata = { title: "All homes | Stays" };

const PAGE_SIZE = 21;

/** The "Homes" tab: every home in one grid. */
export default async function HomesPage() {
  const firstPage = await getListingsOnServer({ page: 1, page_size: PAGE_SIZE });
  return (
    <InfiniteListingGrid title="All homes" firstPage={firstPage} pageSize={PAGE_SIZE} eager />
  );
}
