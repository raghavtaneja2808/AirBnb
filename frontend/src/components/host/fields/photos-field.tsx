"use client";

import { Plus, Star, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { AddPhotos } from "./add-photos";
import type { FieldProps } from "./field-props";

const ROUND_BUTTON =
  "grid size-9 place-items-center rounded-full bg-white shadow-float hover:scale-105";

/** An empty box first. Then the cover photo at full width, and the others in two columns. */
export function PhotosField({ home, onChange }: FieldProps) {
  const { photos } = home;
  const [isAdding, setIsAdding] = useState(false);
  const [dragged, setDragged] = useState<number | null>(null); // the photo being dragged

  /** Take a photo out of the list and put it back in a new place. Place 0 is the cover. */
  function move(from: number, to: number) {
    const others = photos.filter((_, index) => index !== from);
    others.splice(to, 0, photos[from]);
    onChange({ ...home, photos: others });
  }

  function remove(index: number) {
    onChange({ ...home, photos: photos.filter((_, other) => other !== index) });
  }

  return (
    <>
      {photos.length === 0 ? (
        <div className="grid h-[370px] place-content-center justify-items-center gap-6 rounded-2xl border border-dashed border-[#b0b0b0] bg-surface">
          <Image src="/icons/homes.webp" alt="" width={120} height={120} unoptimized />
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="rounded-lg border border-ink bg-white px-6 py-3 text-base leading-5 font-medium hover:bg-surface"
          >
            Add photos
          </button>
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-4">
          {photos.map((url, index) => (
            <li
              key={url}
              draggable
              onDragStart={() => setDragged(index)}
              onDragOver={(event) => event.preventDefault()} // allows dropping here
              onDrop={() => dragged !== null && move(dragged, index)}
              className={`relative aspect-3/2 cursor-grab overflow-hidden rounded-2xl bg-divider ${
                index === 0 ? "col-span-2" : ""
              }`}
            >
              <Image
                src={url}
                alt={`Photo ${index + 1}`}
                fill
                sizes={index === 0 ? "640px" : "320px"}
                draggable={false}
                className="object-cover"
              />
              {index === 0 && (
                <span className="absolute top-4 left-4 rounded-md bg-white px-2.5 py-1.5 font-medium shadow-float">
                  Cover photo
                </span>
              )}
              <div className="absolute top-3 right-3 flex gap-2">
                {index > 0 && (
                  <button
                    type="button"
                    aria-label={`Make photo ${index + 1} the cover`}
                    title="Make cover photo"
                    onClick={() => move(index, 0)}
                    className={ROUND_BUTTON}
                  >
                    <Star size={16} />
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`Remove photo ${index + 1}`}
                  title="Remove"
                  onClick={() => remove(index)}
                  className={ROUND_BUTTON}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
          <li>
            <button
              type="button"
              onClick={() => setIsAdding(true)}
              className="grid aspect-3/2 w-full place-content-center justify-items-center gap-2 rounded-2xl border border-dashed border-[#b0b0b0] bg-surface font-medium hover:border-ink"
            >
              <Plus size={28} strokeWidth={1.5} aria-hidden="true" /> Add more
            </button>
          </li>
        </ul>
      )}

      <AddPhotos
        isOpen={isAdding}
        onClose={() => setIsAdding(false)}
        onAdd={(urls) => {
          const newPhotos = urls.filter((url) => !photos.includes(url));
          onChange({ ...home, photos: [...photos, ...newPhotos].slice(0, 20) });
        }}
      />
    </>
  );
}
