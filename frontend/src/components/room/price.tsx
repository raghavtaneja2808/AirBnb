"use client";

import { formatPrice, plural } from "@/lib/format";
import { useStay } from "./stay-context";

type Props = { className?: string };

/** "₹37,524 for 2 nights", or why there is no price yet. */
export function PriceHeading({ className = "" }: Props) {
  const { price, isLoadingPrice, priceError } = useStay();

  if (!price) {
    let text = "Add dates for prices";
    if (priceError) text = "Price not available";
    if (isLoadingPrice) text = "Checking price…";
    return <p className={`font-medium ${className}`}>{text}</p>;
  }

  return (
    <p className={`transition-opacity ${isLoadingPrice ? "opacity-40" : ""} ${className}`}>
      <span className="font-medium underline">{formatPrice(price.total_price)}</span>{" "}
      <span className="text-base">for {plural(price.nights, "night")}</span>
    </p>
  );
}

/**
 * How the price adds up. Guests see the fees as one amount. The numbers come from the server, so
 * they match the final booking.
 */
export function PriceDetails() {
  const { price, isLoadingPrice } = useStay();
  if (!price) return null;

  const nights = plural(price.nights, "night");
  return (
    <dl
      className={`space-y-3 text-base leading-5 transition-opacity ${isLoadingPrice ? "opacity-40" : ""}`}
    >
      <div className="flex justify-between">
        <dt>
          {nights} x {formatPrice(price.nightly_price)}
        </dt>
        <dd>{formatPrice(price.nightly_price * price.nights)}</dd>
      </div>
      <div className="flex justify-between">
        <dt>Fees</dt>
        <dd>{formatPrice(price.cleaning_fee + price.service_fee)}</dd>
      </div>
      <div className="flex justify-between border-t border-line pt-4 font-medium">
        <dt>Total</dt>
        <dd>{formatPrice(price.total_price)}</dd>
      </div>
    </dl>
  );
}
