"use client";

import { formatPrice, plural } from "@/lib/format";
import { useStay } from "./stay-context";

/** "₹37,524 for 2 nights", or why there is no price yet. */
export function PriceHeading({ className = "" }: { className?: string }) {
  const { price, isLoadingPrice, priceError } = useStay();
  if (!price) {
    const text = isLoadingPrice
      ? "Checking price…"
      : priceError
        ? "Price not available"
        : "Add dates for prices";
    return <p className={`font-medium ${className}`}>{text}</p>;
  }
  return (
    <p className={`transition-opacity ${isLoadingPrice ? "opacity-40" : ""} ${className}`}>
      <span className="font-medium underline">{formatPrice(price.total_price)}</span>{" "}
      <span className="text-base">for {plural(price.nights, "night")}</span>
    </p>
  );
}

/** Every part of the price. The numbers come from the server, so they match the final booking. */
export function PriceBreakdown() {
  const { price, isLoadingPrice } = useStay();
  if (!price) return null;

  const lines = [
    {
      label: `${formatPrice(price.nightly_price)} x ${plural(price.nights, "night")}`,
      amount: price.nightly_price * price.nights,
    },
    { label: "Cleaning fee", amount: price.cleaning_fee },
    { label: "Service fee", amount: price.service_fee },
  ];
  return (
    <dl
      className={`space-y-3 text-base leading-5 transition-opacity ${isLoadingPrice ? "opacity-40" : ""}`}
    >
      {lines.map(({ label, amount }) => (
        <div key={label} className="flex justify-between">
          <dt className="underline">{label}</dt>
          <dd>{formatPrice(amount)}</dd>
        </div>
      ))}
      <div className="flex justify-between border-t border-line pt-5 font-medium">
        <dt>Total</dt>
        <dd>{formatPrice(price.total_price)}</dd>
      </div>
    </dl>
  );
}
