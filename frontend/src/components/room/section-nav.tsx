"use client";

import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { plural } from "@/lib/format";
import { PriceHeading } from "./price";
import { ReserveButton } from "./reserve-button";
import { useStay } from "./stay-context";

const LINKS = [
  { href: "#photos", label: "Photos" },
  { href: "#amenities", label: "Amenities" },
  { href: "#reviews", label: "Reviews" },
  { href: "#location", label: "Location" },
];

/** A bar that slides in once the photos are out of view. It adds Reserve once the card is too. */
export function SectionNav() {
  const { listing } = useStay();
  const isPastPhotos = useIsPast("photos");
  const isPastCard = useIsPast("booking-card");

  return (
    <div
      inert={!isPastPhotos}
      className={`fixed inset-x-0 top-0 z-30 hidden border-b border-line bg-white transition-[translate,opacity] duration-200 lg:block ${
        isPastPhotos ? "" : "-translate-y-full opacity-0"
      }`}
    >
      <div className="page-x">
        <div className="mx-auto flex h-20 max-w-[1120px] items-center justify-between">
          <nav aria-label="On this page" className="flex h-full gap-6">
            {LINKS.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="flex items-center border-y-4 border-transparent font-medium hover:border-b-ink"
              >
                {label}
              </a>
            ))}
          </nav>
          <div
            inert={!isPastCard}
            className={`flex items-center gap-4 transition-opacity duration-200 ${isPastCard ? "" : "opacity-0"}`}
          >
            <div>
              <PriceHeading className="text-base leading-5" />
              {listing.rating !== null && (
                <p className="mt-0.5 flex items-center gap-1 text-xs leading-4">
                  <Star size={10} className="fill-current" aria-hidden="true" />
                  <span className="font-medium">{listing.rating.toFixed(2)}</span>
                  <span className="text-muted">· {plural(listing.rating_count, "review")}</span>
                </p>
              )}
            </div>
            <ReserveButton
              onPickDates={() => document.getElementById("calendar")?.scrollIntoView()}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/** True once the element with this id has scrolled off the top of the screen. */
function useIsPast(id: string): boolean {
  const [isPast, setIsPast] = useState(false);

  // The browser calls us each time the element comes into view or leaves it.
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setIsPast(!entry.isIntersecting && entry.boundingClientRect.top < 0),
      { rootMargin: "-80px 0px 0px" }, // the bar itself covers the top 80px
    );
    observer.observe(document.getElementById(id)!);
    return () => observer.disconnect();
  }, [id]);

  return isPast;
}
