import type { components } from "./schema";

export type ListingCardData = components["schemas"]["ListingCard"];
export type ListingPage = components["schemas"]["ListingPage"];

export type ListingQuery = { city?: string; category?: string; page?: number; page_size?: number };

/** Turn { city: "Goa", page: 2 } into "/api/listings?city=Goa&page=2". */
function listingsPath(query: ListingQuery): string {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value !== undefined) params.set(name, String(value));
  }
  return `/api/listings?${params}`;
}

/** For server components. The answer is shared by all visitors and kept for 5 minutes. */
export async function getListingsOnServer(query: ListingQuery): Promise<ListingPage> {
  const apiOrigin = process.env.API_ORIGIN ?? "http://localhost:8000";
  const response = await fetch(apiOrigin + listingsPath(query), {
    next: { revalidate: 300, tags: ["listings"] },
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
