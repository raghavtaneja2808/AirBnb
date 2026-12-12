"use client";

import Link from "next/link";
import { searchParams } from "@/lib/search";
import { useStay } from "./stay-context";

type Props = { onPickDates: () => void; className?: string };

/** "Check availability" until there are dates, then "Reserve". */
export function ReserveButton({ onPickDates, className = "" }: Props) {
  const { listing, stay, guests, price, isLoadingPrice, priceError } = useStay();
  const style = `cta block rounded-full px-6 py-3.5 text-center text-base leading-5 font-medium text-white ${className}`;

  if (price && !isLoadingPrice) {
    const params = searchParams({ location: "", ...stay, guests });
    return (
      <Link href={`/book/${listing.id}?${params}`} prefetch={false} className={style}>
        Reserve
      </Link>
    );
  }

  let text = "Check availability";
  if (priceError) text = "Change dates";
  if (isLoadingPrice) text = "Checking…";
  return (
    <button
      type="button"
      onClick={onPickDates}
      disabled={isLoadingPrice}
      className={`${style} disabled:opacity-60`}
    >
      {text}
    </button>
  );
}
