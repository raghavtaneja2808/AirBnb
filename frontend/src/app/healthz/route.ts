/** Lets Docker check that Next.js is up, without depending on the API. */
export function GET() {
  return new Response("ok");
}
