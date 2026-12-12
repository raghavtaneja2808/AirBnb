"use client";

import { Grip } from "lucide-react";
import Image from "next/image";
import { useState, type UIEvent } from "react";
import type { Photo } from "@/lib/api/types";
import { Gallery } from "./gallery";

type Props = { photos: Photo[]; title: string };

const COVER_SIZES = "(min-width: 1216px) 560px, (min-width: 744px) 50vw, 100vw";
const SMALL_SIZES = "(min-width: 1216px) 280px, (min-width: 744px) 25vw, 100vw";

/**
 * The photos at the top of the page. The same list is a strip to swipe through on phones and a
 * mosaic of five on larger screens, so every photo is downloaded only once.
 */
export function Photos({ photos, title }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [shown, setShown] = useState(0); // which photo the phone strip is on
  // With fewer than five photos, the cover fills the whole mosaic.
  const inMosaic = photos.length >= 5 ? 5 : 1;
  const coverStyle = inMosaic === 5 ? "sm:row-span-2 sm:col-span-2" : "sm:row-span-2 sm:col-span-4";

  function onScroll(event: UIEvent<HTMLUListElement>) {
    const strip = event.currentTarget;
    setShown(Math.round(strip.scrollLeft / strip.clientWidth));
  }

  return (
    <section id="photos" aria-label="Photos" className="relative scroll-mt-24 max-sm:-mx-6">
      <ul
        className="no-scrollbar flex aspect-4/3 snap-x snap-mandatory overflow-x-auto sm:grid sm:aspect-[1120/475] sm:grid-cols-4 sm:grid-rows-2 sm:gap-2 sm:overflow-hidden sm:rounded-xl"
        onScroll={onScroll}
      >
        {photos.map((photo, index) => {
          const isCover = index === 0;
          const isInMosaic = index < inMosaic;
          return (
            <li
              key={photo.id}
              className={`relative w-full shrink-0 snap-start bg-divider ${isCover ? coverStyle : ""} ${isInMosaic ? "" : "sm:hidden"}`}
            >
              <button
                type="button"
                aria-label={`Open photo ${index + 1}`}
                onClick={() => setIsOpen(true)}
                className="absolute inset-0 after:absolute after:inset-0 after:bg-black after:opacity-0 after:transition-opacity pointer-fine:hover:after:opacity-15"
              >
                <Image
                  src={photo.url}
                  alt={`${title}, photo ${index + 1}`}
                  fill
                  sizes={isCover ? COVER_SIZES : SMALL_SIZES}
                  loading={isInMosaic ? "eager" : "lazy"}
                  fetchPriority={isCover ? "high" : undefined}
                  className="object-cover"
                />
              </button>
            </li>
          );
        })}
      </ul>
      <span className="absolute right-6 bottom-10 rounded bg-black/65 px-2.5 py-1 text-xs leading-4 font-medium text-white sm:hidden">
        {shown + 1} / {photos.length}
      </span>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="absolute right-6 bottom-6 hidden items-center gap-2 rounded-lg bg-[#f2f2f2] px-4 py-[7px] font-medium shadow-float hover:bg-white sm:flex"
      >
        <Grip size={16} aria-hidden="true" /> Show all photos
      </button>

      <Gallery photos={photos} title={title} isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </section>
  );
}
