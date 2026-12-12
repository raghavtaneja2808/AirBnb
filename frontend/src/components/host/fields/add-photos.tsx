"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";

const SAMPLE_PHOTOS = [
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750",
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688",
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85",
  "https://images.unsplash.com/photo-1484154218962-a197022b5858",
  "https://images.unsplash.com/photo-1552321554-5fefe8c9ef14",
];

type Props = { isOpen: boolean; onClose: () => void; onAdd: (urls: string[]) => void };

/** A pop-up for pasting links to photos. */
export function AddPhotos({ isOpen, onClose, onAdd }: Props) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  function finish(urls: string[]) {
    onAdd(urls);
    setText("");
    setError("");
    onClose();
  }

  /** Try to open every link first, so a wrong one never reaches the home's page. */
  async function addLinks() {
    const urls = text.split(/\s+/).filter((url) => url !== ""); // one link per line
    if (urls.length === 0) return setError("Paste at least one link.");

    setIsBusy(true);
    const works = await Promise.all(urls.map(isPhoto));
    setIsBusy(false);

    const broken = urls.find((_, index) => !works[index]);
    if (broken) setError(`We couldn't open a photo at ${broken}`);
    else finish(urls);
  }

  return (
    <Dialog title="Add photos" size="small" isOpen={isOpen} onClose={onClose}>
      <h2 className="text-center text-[26px] leading-[30px] font-semibold">Add photos</h2>
      <p className="mt-2 text-center text-muted">
        Right-click a photo on the web and choose “Copy image address”.
      </p>
      <textarea
        aria-label="Links to photos"
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="https://… (one link per line)"
        rows={4}
        className="mt-6 w-full resize-none rounded-xl border border-[#8c8c8c] p-4 text-base leading-5 focus:border-ink focus:ring-1 focus:ring-ink focus:outline-none"
      />
      {error && (
        <p role="alert" className="mt-2 break-all text-[#c13515]">
          {error}
        </p>
      )}
      <button
        type="button"
        onClick={addLinks}
        disabled={isBusy}
        className="mt-4 h-12 w-full rounded-xl bg-ink text-base font-medium text-white disabled:opacity-60"
      >
        {isBusy ? "Checking…" : "Add"}
      </button>
      <button
        type="button"
        onClick={() => finish(SAMPLE_PHOTOS)}
        className="mt-3 h-12 w-full rounded-xl text-base font-medium underline hover:bg-surface"
      >
        Use sample photos
      </button>
    </Dialog>
  );
}

/** Let the browser load the link as a picture, and see if that works. */
function isPhoto(url: string): Promise<boolean> {
  if (!url.startsWith("https://")) return Promise.resolve(false);
  return new Promise((resolve) => {
    const picture = new window.Image();
    picture.onload = () => resolve(true);
    picture.onerror = () => resolve(false);
    picture.src = url;
  });
}
