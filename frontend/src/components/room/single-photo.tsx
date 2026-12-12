"use client";

import { ChevronLeft, ChevronRight, LoaderCircle, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, type KeyboardEvent, type ReactNode, type TouchEvent } from "react";
import type { Photo } from "@/lib/api/types";

type Props = {
  photos: Photo[];
  title: string;
  index: number;
  onChange: (index: number) => void;
  onClose: () => void;
};

/** One photo on black, with arrows, arrow keys and swiping. */
export function SinglePhoto({ photos, title, index, onChange, onClose }: Props) {
  const viewer = useRef<HTMLDialogElement>(null);
  const touchStart = useRef<number | null>(null); // where the finger landed, from the left
  const isFirst = index === 0;
  const isLast = index === photos.length - 1;

  // Its own <dialog> on top of the gallery's, so Escape closes only this one and the keyboard
  // focus goes back to the photo that was clicked.
  useEffect(() => {
    const dialog = viewer.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  function move(step: number) {
    const next = index + step;
    if (next >= 0 && next < photos.length) onChange(next);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowLeft") move(-1);
    if (event.key === "ArrowRight") move(1);
  }

  function onTouchStart(event: TouchEvent) {
    // Two fingers are a pinch to zoom, not a swipe.
    const isOneFinger = event.touches.length === 1;
    touchStart.current = isOneFinger ? event.touches[0].clientX : null;
  }

  /** Swipe left for the next photo and right for the one before. */
  function onTouchEnd(event: TouchEvent) {
    if (touchStart.current === null) return;
    const distance = event.changedTouches[0].clientX - touchStart.current;
    if (distance < -50) move(1);
    if (distance > 50) move(-1);
  }

  return (
    <dialog
      ref={viewer}
      aria-label={`Photo ${index + 1} of ${photos.length}`}
      onKeyDown={onKeyDown}
      onClose={onClose}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="m-0 h-dvh max-h-none w-full max-w-none flex-col bg-black text-white open:flex"
    >
      <div className="grid h-20 shrink-0 grid-cols-3 items-center px-6">
        <button
          type="button"
          onClick={() => viewer.current?.close()}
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
        {photos.map((photo, i) => {
          if (i < index - 1 || i > index + 1) return null;
          return (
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
          );
        })}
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

type SideButtonProps = {
  label: string;
  side: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
};

function SideButton({ label, side, disabled, onClick, children }: SideButtonProps) {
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
