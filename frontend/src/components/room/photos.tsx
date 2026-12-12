"use client";

import { ChevronLeft, ChevronRight, Grip, LoaderCircle, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from "react";
import { Dialog } from "@/components/ui/dialog";
import type { Photo as PhotoInfo } from "@/lib/api/listings";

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

function SinglePhoto({
  photos,
  title,
  index,
  onChange,
  onClose,
}: Props & { index: number; onChange: (index: number) => void; onClose: () => void }) {
  const viewer = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<number | null>(null);
  const isFirst = index === 0;
  const isLast = index === photos.length - 1;

  // Its own <dialog> on top of the gallery's, so Escape closes only this one and the keyboard
  // focus goes back to the photo that was clicked.
  useEffect(() => {
    if (!viewer.current!.open) viewer.current!.showModal();
  }, []);

  function move(step: number) {
    const next = index + step;
    if (next >= 0 && next < photos.length) onChange(next);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  }

  /** Swipe left for the next photo and right for the one before. */
  function onTouchEnd(event: TouchEvent) {
    if (touchStart.current === null) return;
    const distance = event.changedTouches[0].clientX - touchStart.current;
    if (Math.abs(distance) > 50) move(distance < 0 ? 1 : -1);
  }

  return (
    <dialog
      ref={viewer}
      aria-label={`Photo ${index + 1} of ${photos.length}`}
      onKeyDown={onKeyDown}
      onClose={onClose}
      onTouchStart={(event) => {
        // Two fingers are a pinch to zoom, not a swipe.
        touchStart.current = event.touches.length === 1 ? event.touches[0].clientX : null;
      }}
      onTouchEnd={onTouchEnd}
      className="m-0 h-dvh max-h-none w-full max-w-none flex-col bg-black text-white open:flex"
    >
      <div className="grid h-20 shrink-0 grid-cols-3 items-center px-6">
        <button
          type="button"
          onClick={() => viewer.current!.close()}
          className="flex items-center gap-2 justify-self-start rounded-lg px-3 py-2 font-medium hover:bg-white/15"
        >
          <X size={16} /> Close
        </button>
        <span className="justify-self-center text-base">
          {index + 1} / {photos.length}
        </span>
      </div>
      <div className="relative m-4 flex-1 sm:mx-28 sm:mb-16">
        {/* Sits behind the photo, so it only shows while the photo loads. */}
        <LoaderCircle
          size={28}
          aria-hidden="true"
          className="absolute inset-0 m-auto animate-spin text-white/50"
        />
        {/* The photos on either side load too, so the next one appears at once. */}
        {photos.map(
          (photo, i) =>
            Math.abs(i - index) <= 1 && (
              <Image
                key={photo.id}
                src={photo.url}
                alt={`${title}, photo ${i + 1}`}
                fill
                sizes="100vw"
                loading="eager"
                className={`object-contain transition-opacity duration-300 ${
                  i === index ? "" : "invisible opacity-0"
                }`}
              />
            ),
        )}
      </div>
      <SideButton label="Previous photo" side="left-6" disabled={isFirst} onClick={() => move(-1)}>
        <ChevronLeft size={20} />
      </SideButton>
      <SideButton label="Next photo" side="right-6" disabled={isLast} onClick={() => move(1)}>
        <ChevronRight size={20} />
      </SideButton>
    </dialog>
  );
}

function SideButton({
  label,
  side,
  disabled,
  onClick,
  children,
}: {
  label: string;
  side: string;
  disabled: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      // Not "disabled", which would drop the keyboard focus on the last photo.
      aria-disabled={disabled}
      onClick={onClick}
      className={`absolute bottom-6 grid size-12 place-items-center rounded-full border border-white/70 hover:bg-white/15 transition-opacity aria-disabled:cursor-default aria-disabled:opacity-0 sm:top-1/2 sm:bottom-auto ${side}`}
    >
      {children}
    </button>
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
