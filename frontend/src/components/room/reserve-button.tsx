"use client";

import Link from "next/link";
import { useStay } from "./stay-context";

/** "Check availability" until there are dates, then "Reserve". */
export function ReserveButton({
  onPickDates,
  className = "",
}: {
  onPickDates: () => void;
  className?: string;
}) {
  const { price, isLoadingPrice, priceError } = useStay();
  const style = `cta block rounded-full px-6 py-3.5 text-center text-base leading-5 font-medium text-white ${className}`;

  if (price && !isLoadingPrice) {
    return (
      <Link href="/coming-soon" className={style}>
        Reserve
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={onPickDates}
      disabled={isLoadingPrice}
      className={`${style} disabled:opacity-60`}
    >
      {isLoadingPrice ? "Checking…" : priceError ? "Change dates" : "Check availability"}
    </button>
  );
}
