"use client";

import { useState } from "react";

/** Text that starts shortened if it is longer than `limit` letters. */
export function ShowMore({
  text,
  limit,
  className = "",
}: {
  text: string;
  limit: number;
  className?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const isLong = text.length > limit;

  return (
    <div className={className}>
      <p className="text-base leading-6 whitespace-pre-line">
        {isLong && !isOpen ? `${text.slice(0, limit).trimEnd()}…` : text}
      </p>
      {isLong && !isOpen && (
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
