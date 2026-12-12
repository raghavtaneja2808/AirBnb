import { Star } from "lucide-react";

export function Stars({ rating, size = 10 }: { rating: number; size?: number }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className="inline-flex gap-px">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          aria-hidden="true"
          className={`stroke-none ${star <= Math.round(rating) ? "fill-ink" : "fill-line"}`}
        />
      ))}
    </span>
  );
}
