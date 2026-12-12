/** A grey placeholder the same size as a card, so nothing jumps when the real one arrives. */
export function CardSkeleton() {
  return (
    <div className="@container animate-pulse" aria-hidden="true">
      <div className="aspect-20/19 rounded-card bg-divider" />
      <div className="mt-2 h-4 w-3/5 rounded bg-divider" />
      <div className="mt-1.5 h-3.5 w-4/5 rounded bg-divider" />
      <div className="mt-1.5 h-3.5 w-2/5 rounded bg-divider" />
      {/* On narrow cards the rating has its own line. */}
      <div className="mt-1.5 hidden h-[13px] w-1/4 rounded bg-divider @max-[180px]:block" />
    </div>
  );
}
