type Props = { message?: string; onRetry: () => void };

/** Shown in place of something that couldn't be loaded. */
export function LoadProblem({
  message = "We couldn't load this page. Please try again in a moment.",
  onRetry,
}: Props) {
  return (
    <section className="page-x flex flex-col items-center py-24 text-center">
      <h1 className="text-[22px] leading-[26px] font-medium">Something went wrong</h1>
      <p className="mt-2 text-base leading-6 text-muted">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-6 rounded-lg border border-ink px-6 py-[13px] text-base leading-5 font-medium hover:bg-surface"
      >
        Try again
      </button>
    </section>
  );
}
