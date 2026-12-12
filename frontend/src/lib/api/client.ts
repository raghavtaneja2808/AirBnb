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
  return readAnswer<T>(response);
}

/** Send something to the API. POST adds something, PUT changes it and DELETE removes it. */
export async function sendJson<T>(
  method: "POST" | "PUT" | "DELETE",
  path: string,
  data: object = {},
): Promise<T> {
  const response = await fetch(origin + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  return readAnswer<T>(response);
}

async function readAnswer<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const body = await response.json().catch(() => null); // the body may not be JSON
    const message = body?.error?.message ?? "Something went wrong. Please try again.";
    throw new ApiError(response.status, message);
  }
  return response.json();
}
