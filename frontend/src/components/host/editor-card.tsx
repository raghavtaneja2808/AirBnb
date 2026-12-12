import Image from "next/image";
import type { ReactNode } from "react";
import { plural } from "@/lib/format";

type Props = { label: string; isOpen: boolean; onClick: () => void; children: ReactNode };

/** One card on the left of the editor: a name, and the answer in grey. */
export function EditorCard({ label, isOpen, onClick, children }: Props) {
  return (
    <button
      type="button"
      onClick={onClick}
      // Phones open the card as a page, so there no card looks chosen.
      className={`block w-full rounded-2xl bg-white p-5 text-left shadow-panel transition-[scale] active:scale-98 ${
        isOpen ? "lg:bg-surface lg:ring-2 lg:ring-ink" : "hover:bg-surface"
      }`}
    >
      <span className="block text-base leading-5 font-medium">{label}</span>
      <div className="mt-1 text-base leading-6 text-muted">{children}</div>
    </button>
  );
}

/** The first three photos, spread out like playing cards. */
export function PhotosPreview({ photos }: { photos: string[] }) {
  const [cover, left, right] = photos;

  return (
    <div className="relative mx-auto mt-5 mb-2 h-[130px] w-[230px]">
      {left && <SmallPhoto src={left} className="top-5 left-0 -rotate-6" />}
      {right && <SmallPhoto src={right} className="top-5 right-0 rotate-6" />}
      {cover && <SmallPhoto src={cover} className="inset-x-0 top-0 mx-auto" />}
      <span className="absolute inset-x-0 top-2 mx-auto w-max rounded-full bg-white px-2.5 py-1 text-xs leading-4 font-medium text-ink shadow-float">
        {plural(photos.length, "photo")}
      </span>
    </div>
  );
}

function SmallPhoto({ src, className }: { src: string; className: string }) {
  return (
    <span
      className={`absolute block h-[110px] w-[130px] overflow-hidden rounded-xl bg-divider shadow-float ${className}`}
    >
      <Image src={src} alt="" fill sizes="130px" className="object-cover" />
    </span>
  );
}
