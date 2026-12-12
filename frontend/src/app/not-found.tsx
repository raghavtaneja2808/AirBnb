import Link from "next/link";

/** Shown for an address that doesn't exist, such as a home that was removed. */
export default function NotFound() {
  return (
    <section className="page-x flex flex-col items-center py-24 text-center">
      <h1 className="text-[22px] leading-[26px] font-medium">We can&apos;t find that page</h1>
      <p className="mt-2 text-base leading-6 text-muted">
        The home may have been removed, or the link may be wrong.
      </p>
      <Link
        href="/homes"
        className="mt-6 rounded-lg border border-ink px-6 py-[13px] text-base leading-5 font-medium hover:bg-surface"
      >
        See all homes
      </Link>
    </section>
  );
}
