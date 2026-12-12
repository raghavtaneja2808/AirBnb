type Query = Record<string, string | number | null | undefined>;

/** An answer from the API that isn't a success. `code` is a word such as "dates_unavailable". */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
  }
}

/**
 * Ask the API for something. Server components call FastAPI directly. The browser calls our own
 * address, and Next.js forwards it. Always fresh, because prices and dates can change any time.
 */
export async function getJson<T>(path: string, query: Query = {}): Promise<T> {
  const params = new URLSearchParams();
  for (const [name, value] of Object.entries(query)) {
    if (value != null) params.set(name, String(value));
  }
  const isServer = typeof window === "undefined";
  const origin = isServer ? (process.env.API_ORIGIN ?? "http://localhost:8000") : "";

  const response = await fetch(`${origin}${path}?${params}`, { cache: "no-store" });
  if (!response.ok) {
    const body = await response.json().catch(() => null); // the body may not be JSON
    throw new ApiError(
      response.status,
      body?.error?.code ?? "unknown",
      body?.error?.message ?? "Something went wrong. Please try again.",
    );
  }
  return response.json();
}
