"use client";

import { Share } from "lucide-react";
import { useState } from "react";

type Props = { title: string; className: string };

/** Opens the phone's share menu. Computers copy the link instead. */
export function ShareButton({ title, className }: Props) {
  const [isCopied, setIsCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share && matchMedia("(pointer: coarse)").matches) {
      await navigator.share({ title, url }).catch(() => {}); // closing the menu is not a problem
      return;
    }
    await navigator.clipboard.writeText(url);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  }

  return (
    <button type="button" onClick={share} aria-label="Share this home" className={className}>
      <Share size={16} aria-hidden="true" />
      <span aria-live="polite" className="max-sm:sr-only">
        {isCopied ? "Link copied" : "Share"}
      </span>
    </button>
  );
}
