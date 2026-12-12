"use client"; // Next.js requires this for error pages.

/** Shown in place of a page that fails to load, for example when the API is down. */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <section className="page-x flex flex-col items-center py-24 text-center">
      <h1 className="text-[22px] leading-[26px] font-medium">Something went wrong</h1>
      <p className="mt-2 text-base leading-6 text-muted">
        We couldn&apos;t load this page. Please try again in a moment.
      </p>
      <button
        type="button"
        onClick={retry}
        className="mt-6 rounded-lg border border-ink px-6 py-[13px] text-base leading-5 font-medium hover:bg-surface"
      >
        Try again
      </button>
    </section>
  );
}
