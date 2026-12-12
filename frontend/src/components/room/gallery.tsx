"use client";

import Image from "next/image";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import type { Photo } from "@/lib/api/types";
import { SinglePhoto } from "./single-photo";

type Props = { photos: Photo[]; title: string; isOpen: boolean; onClose: () => void };

const WIDE_SIZES = "(min-width: 768px) 720px, 100vw";
const SMALL_SIZES = "(min-width: 768px) 360px, 50vw";

/** Every photo on one page. Clicking one shows it alone on black. */
export function Gallery({ photos, title, isOpen, onClose }: Props) {
  const [single, setSingle] = useState<number | null>(null); // the photo shown alone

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
                <Image
                  src={photo.url}
                  alt={`${title}, photo ${index + 1}`}
                  fill
                  sizes={isWide ? WIDE_SIZES : SMALL_SIZES}
                  className="object-cover"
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
