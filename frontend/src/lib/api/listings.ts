import type { components, operations } from "./schema";

export type ListingCardData = components["schemas"]["ListingCard"];
export type ListingPage = components["schemas"]["ListingPage"];

/** The filters the API understands, taken from its own definition. */
export type ListingQuery = NonNullable<operations["get_listings_api_listings_get"]["parameters"]["query"]>;

/** Turn { location: "Goa", page: 2 } into "/api/listings?location=Goa&page=2". */
function listingsPath(query: ListingQuery): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value != null) params.set(name, String(value));
  }
  return `/api/listings?${params}`;
}

/** For server components. Always fresh: the API is on the same machine, so this is quick. */
export async function getListingsOnServer(query: ListingQuery): Promise<ListingPage> {
  const apiOrigin = process.env.API_ORIGIN ?? "http://localhost:8000";
  const response = await fetch(apiOrigin + listingsPath(query), {
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Could not load listings (${response.status})`);
  return response.json();
}

/** For client components. The browser calls our own address and Next.js forwards it. */
export async function getListingsInBrowser(query: ListingQuery): Promise<ListingPage> {
  const response = await fetch(listingsPath(query));
  if (!response.ok) throw new Error(`Could not load listings (${response.status})`);
  return response.json();
}
