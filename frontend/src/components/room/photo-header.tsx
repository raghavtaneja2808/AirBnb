import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { SaveButton } from "@/components/wishlist/save-button";
import type { Photo } from "@/lib/api/types";
import { Photos } from "./photos";
import { ShareButton } from "./share-button";

type Props = { title: string; photos: Photo[] };

const TEXT_BUTTON = "flex items-center gap-2 rounded-lg px-3 py-2 font-medium hover:bg-surface";
const ROUND_BUTTON = "grid size-9 place-items-center rounded-full bg-white shadow-float";

/** The top of the page. On phones the title moves below the photos, into RoomSummary. */
export function PhotoHeader({ title, photos }: Props) {
  return (
    <>
      <div className="hidden items-end justify-between gap-8 pt-6 pb-4 sm:flex">
        <h1 className="text-[26px] leading-[30px] font-medium">{title}</h1>
        <div className="flex shrink-0">
          <ShareButton title={title} className={TEXT_BUTTON} />
          <SaveButton className={TEXT_BUTTON} />
        </div>
      </div>

      <div className="relative">
        <Photos photos={photos} title={title} />
        {/* Phones only: round buttons on top of the photos. */}
        <div className="absolute inset-x-0 top-4 flex justify-between sm:hidden">
          <Link
            href="/homes"
            aria-label="Back to all homes"
            className="grid size-9 place-items-center rounded-full bg-white shadow-float"
          >
            <ChevronLeft size={18} />
          </Link>
          <div className="flex gap-3">
            <ShareButton title={title} className={ROUND_BUTTON} />
            <SaveButton className={ROUND_BUTTON} />
          </div>
        </div>
      </div>
    </>
  );
}
