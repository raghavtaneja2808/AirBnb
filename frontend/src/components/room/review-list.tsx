import { Avatar } from "@/components/ui/avatar";
import { ShowMore } from "@/components/ui/show-more";
import { Stars } from "@/components/ui/stars";
import type { Review } from "@/lib/api/types";
import { formatMonth, timeSince } from "@/lib/format";

type Props = { reviews: Review[]; className?: string };

export function ReviewList({ reviews, className = "" }: Props) {
  return (
    <ul className={`grid gap-x-24 gap-y-10 ${className}`}>
      {reviews.map((review) => (
        <li key={review.id}>
          <div className="flex items-center gap-3">
            <Avatar name={review.guest_name} />
            <div>
              <h3 className="text-base leading-5 font-medium">{review.guest_name}</h3>
              <p className="text-muted">{timeSince(review.guest_joined_at)} on Stays</p>
            </div>
          </div>
          <p className="mt-3 flex items-center gap-1.5">
            <Stars rating={review.rating} /> ·{" "}
            <span className="text-muted">{formatMonth(review.created_at)}</span>
          </p>
          <ShowMore text={review.body} limit={180} className="mt-1" />
        </li>
      ))}
    </ul>
  );
}
