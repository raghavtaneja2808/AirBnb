import Link from "next/link";

type Props = {
  /** The same search without filters, or null if no filters are on. */
  withoutFilters: string | null;
};

/** Shown when no home matches. With filters on, it offers to take them away. */
export function NoResults({ withoutFilters }: Props) {
  return (
    <div className="py-20 text-center">
      <h2 className="text-[22px] leading-[26px] font-medium">No exact matches</h2>
      <p className="mt-2 text-base text-muted">
        {withoutFilters
          ? "Try changing or removing some of your filters."
          : "Try changing your dates, number of guests or destination."}
      </p>
      <Link
        href={withoutFilters ?? "/homes"}
        className="mt-6 inline-block rounded-lg border border-ink px-6 py-3 font-medium hover:bg-surface"
      >
        {withoutFilters ? "Remove all filters" : "See all homes"}
      </Link>
    </div>
  );
}
