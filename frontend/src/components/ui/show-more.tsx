"use client";

import { useState } from "react";

type Props = { text: string; limit: number; className?: string };

/** Text that starts shortened if it is longer than `limit` letters. */
export function ShowMore({ text, limit, className = "" }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const isShortened = text.length > limit && !isOpen;

  return (
    <div className={className}>
      <p className="text-base leading-6 whitespace-pre-line">
        {isShortened ? `${text.slice(0, limit).trimEnd()}…` : text}
      </p>
      {isShortened && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="mt-2 text-base font-medium underline"
        >
          Show more
        </button>
      )}
    </div>
  );
}
