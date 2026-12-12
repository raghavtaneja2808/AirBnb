// This code runs in two places. On the Next.js server we call FastAPI directly. In the browser we
// call our own site, and Next.js passes it on to FastAPI.
const isServer = typeof window === "undefined";
const origin = isServer ? (process.env.API_ORIGIN ?? "http://localhost:8000") : "";

/** An answer from the API that isn't a success, such as 404 for a home that doesn't exist. */
export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/** Ask the API for something. Always fresh, because prices and dates can change any time. */
export async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(origin + path, { cache: "no-store" });
  if (!response.ok) {
    const body = await response.json().catch(() => null); // the body may not be JSON
    const message = body?.error?.message ?? "Something went wrong. Please try again.";
    throw new ApiError(response.status, message);
  }
  return response.json();
}
