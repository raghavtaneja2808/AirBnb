"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type UIEvent } from "react";
import type { Photo } from "@/lib/api/types";

/**
 * Where the card is shown:
 * - "row": in a sideways-scrolling row on the home page
 * - "grid": in the home page grid, two per line on phones
 * - "results": in search results, one per line on phones
 */
export type CardLayout = "row" | "grid" | "results";

type Props = {
  photos: Photo[];
  shown: number;
  onShow: (index: number) => void;
  alt: string;
  href: string;
  eager: boolean;
  layout: CardLayout;
};

// Tells the browser how wide the photo will be, so it downloads a fitting size.
const CARD_SIZES =
  "(min-width: 1440px) 14vw, (min-width: 1128px) 17vw, (min-width: 950px) 20vw, (min-width: 744px) 25vw, 50vw";
const RESULT_SIZES =
  "(min-width: 1440px) 17vw, (min-width: 1128px) 20vw, (min-width: 950px) 25vw, (min-width: 744px) 33vw, 100vw";

/**
 * Swipe or use the arrows. The browser does the sliding, through CSS scroll snapping.
 *
 * In a row of cards, a swipe moves the row instead, so phone users can reach the other homes.
 */
export function PhotoCarousel({ photos, shown, onShow, alt, href, eager, layout }: Props) {
  const inRow = layout === "row";
  const track = useRef<HTMLDivElement>(null);
  // Load only the cover at first, and the rest once the visitor shows interest.
  const [interested, setInterested] = useState(false);
  const visible = interested ? photos : photos.slice(0, 1);

  function slide(step: number) {
    const element = track.current;
    element?.scrollBy({ left: step * element.clientWidth, behavior: "smooth" });
  }

  function onScroll(event: UIEvent<HTMLDivElement>) {
    const { scrollLeft, clientWidth } = event.currentTarget;
    const index = Math.round(scrollLeft / clientWidth);
    // Safari lets a swipe pull past the first and last photo, so keep the number in range.
    const last = photos.length - 1;
    onShow(Math.min(Math.max(index, 0), last));
  }

  return (
    <div
      className="group/photos relative aspect-20/19 overflow-hidden rounded-card bg-divider"
      onMouseEnter={() => setInterested(true)}
      onTouchStart={() => {
        if (!inRow) setInterested(true);
      }}
      onFocus={() => setInterested(true)}
    >
      <div
        ref={track}
        className={`no-scrollbar flex h-full snap-x snap-mandatory ${
          inRow ? "overflow-x-hidden" : "overflow-x-auto overscroll-x-contain"
        }`}
        onScroll={onScroll}
      >
        {visible.map((photo, position) => (
          <Link
            key={photo.id}
            href={href}
            target="_blank"
            prefetch={false}
            tabIndex={-1}
            className="relative h-full w-full shrink-0 snap-start"
          >
            <Image
              src={photo.url}
              alt={position === 0 ? alt : `${alt}, photo ${position + 1}`}
              fill
              sizes={layout === "results" ? RESULT_SIZES : CARD_SIZES}
              loading={eager && position === 0 ? "eager" : "lazy"}
              className="object-cover"
            />
          </Link>
        ))}
      </div>

      {shown > 0 && <Arrow direction="left" onClick={() => slide(-1)} />}
      {shown < photos.length - 1 && <Arrow direction="right" onClick={() => slide(1)} />}

      {/* With a mouse, the dots appear on hover. On a touch screen they stay visible. */}
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1 transition-opacity pointer-fine:opacity-0 pointer-fine:group-hover/photos:opacity-100 ${
          inRow ? "pointer-coarse:hidden" : ""
        }`}
        aria-hidden="true"
      >
        {photos.map((photo, position) => (
          <span
            key={photo.id}
            className={`size-1.5 rounded-full bg-white ${position === shown ? "" : "opacity-60"}`}
          />
        ))}
      </div>
    </div>
  );
}

type ArrowProps = { direction: "left" | "right"; onClick: () => void };

function Arrow({ direction, onClick }: ArrowProps) {
  const Icon = direction === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={direction === "left" ? "Previous photo" : "Next photo"}
      className={`absolute top-1/2 hidden size-7 -translate-y-1/2 place-items-center rounded-full bg-white/90 opacity-0 shadow-float transition-opacity group-hover/photos:opacity-100 hover:bg-white focus-visible:opacity-100 sm:grid ${
        direction === "left" ? "left-2" : "right-2"
      }`}
    >
      <Icon size={16} />
    </button>
  );
}
