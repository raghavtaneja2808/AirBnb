"use client";

import { Grip } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import type { Photo as PhotoInfo } from "@/lib/api/types";
import { SinglePhoto } from "./single-photo";

type Props = { photos: PhotoInfo[]; title: string };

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

  return (
    <section id="photos" aria-label="Photos" className="relative scroll-mt-24 max-sm:-mx-6">
      <ul
        className="no-scrollbar flex aspect-4/3 snap-x snap-mandatory overflow-x-auto sm:grid sm:aspect-[1120/475] sm:grid-cols-4 sm:grid-rows-2 sm:gap-2 sm:overflow-hidden sm:rounded-xl"
        onScroll={({ currentTarget }) =>
          setShown(Math.round(currentTarget.scrollLeft / currentTarget.clientWidth))
        }
      >
        {photos.map((photo, index) => {
          const coverSpan = inMosaic === 1 ? "sm:col-span-4" : "sm:col-span-2";
          return (
            <li
              key={photo.id}
              className={`relative w-full shrink-0 snap-start bg-divider ${
                index === 0 ? `sm:row-span-2 ${coverSpan}` : ""
              } ${index >= inMosaic ? "sm:hidden" : ""}`}
            >
              <button
                type="button"
                aria-label={`Open photo ${index + 1}`}
                onClick={() => setIsOpen(true)}
                className="absolute inset-0 after:absolute after:inset-0 after:bg-black after:opacity-0 after:transition-opacity pointer-fine:hover:after:opacity-15"
              >
                <Photo
                  src={photo.url}
                  alt={`${title}, photo ${index + 1}`}
                  sizes={index === 0 ? COVER_SIZES : SMALL_SIZES}
                  eager={index < inMosaic}
                  isCover={index === 0}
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

/** Every photo on one page. Clicking one shows it alone on black. */
function Gallery({
  photos,
  title,
  isOpen,
  onClose,
}: Props & { isOpen: boolean; onClose: () => void }) {
  const [single, setSingle] = useState<number | null>(null);

  function close() {
    setSingle(null);
    onClose();
  }

  return (
    <Dialog title={`Photos of ${title}`} isOpen={isOpen} onClose={close} size="screen">
      <ul className="mx-auto grid max-w-[720px] grid-cols-2 gap-2">
        {photos.map((photo, index) => {
          const isWide = index % 3 === 0; // one wide photo, then two smaller ones
          return (
            <li key={photo.id} className={isWide ? "col-span-2" : ""}>
              <button
                type="button"
                aria-label={`Show photo ${index + 1} alone`}
                onClick={() => setSingle(index)}
                className={`relative block w-full bg-divider ${isWide ? "aspect-3/2" : "aspect-square"}`}
              >
                <Photo
                  src={photo.url}
                  alt={`${title}, photo ${index + 1}`}
                  sizes={
                    isWide ? "(min-width: 768px) 720px, 100vw" : "(min-width: 768px) 360px, 50vw"
                  }
                />
              </button>
            </li>
          );
        })}
      </ul>
      {single !== null && (
        <SinglePhoto
          photos={photos}
          title={title}
          index={single}
          onChange={setSingle}
          onClose={() => setSingle(null)}
        />
      )}
    </Dialog>
  );
}

function Photo({
  src,
  alt,
  sizes,
  eager = false,
  isCover = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  eager?: boolean;
  isCover?: boolean;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={isCover ? "high" : undefined}
      className="object-cover"
    />
  );
}
