import { ArrowLeft, Eye, Settings } from "lucide-react";
import Link from "next/link";
import type { HomeForm } from "@/lib/api/types";
import { EditorCard, PhotosPreview } from "./editor-card";
import { StatusLabel } from "./home-item";
import { QUESTIONS } from "./questions";

// The editor shows the same questions as "Add a home", in the order a host changes them most.
const ORDER = [
  "Photos",
  "Title",
  "Pricing",
  "Property type",
  "Type of place",
  "Number of guests and rooms",
  "Description",
  "Amenities",
  "Location",
];

export const ROUND_BUTTON =
  "grid size-10 shrink-0 place-items-center rounded-full bg-[#f2f2f2] hover:bg-divider";

type Props = {
  id: string;
  home: HomeForm;
  /** The label of the open card. */
  open: string;
  onOpen: (label: string) => void;
  /** The gear button swaps the cards for the status and remove cards. */
  isSettings: boolean;
  onSettings: (isSettings: boolean) => void;
  className: string;
};

/** The left side of the editor. */
export function EditorCards(props: Props) {
  return (
    <aside
      className={`px-6 py-8 lg:overflow-y-auto lg:border-r lg:border-line lg:px-10 ${props.className}`}
    >
      {props.isSettings ? <SettingsCards {...props} /> : <HomeCards {...props} />}
    </aside>
  );
}

function HomeCards({ id, home, open, onOpen, onSettings }: Props) {
  return (
    <>
      <div className="flex items-center gap-3">
        <Link href="/hosting/listings" aria-label="Back to your listings" className={ROUND_BUTTON}>
          <ArrowLeft size={18} />
        </Link>
        <h1 className="flex-1 text-[26px] leading-[30px] font-semibold">Listing editor</h1>
        {home.is_listed && (
          <Link
            href={`/rooms/${id}`}
            target="_blank"
            aria-label="See the page that guests see"
            className={ROUND_BUTTON}
          >
            <Eye size={18} />
          </Link>
        )}
        <button
          type="button"
          aria-label="Edit preferences"
          onClick={() => onSettings(true)}
          className={ROUND_BUTTON}
        >
          <Settings size={18} />
        </button>
      </div>

      <div className="mt-8 space-y-4">
        {ORDER.map((label) => (
          <EditorCard
            key={label}
            label={label}
            isOpen={open === label}
            onClick={() => onOpen(label)}
          >
            <p className="line-clamp-3">
              {QUESTIONS.find((question) => question.label === label)?.summary(home)}
            </p>
            {label === "Photos" && <PhotosPreview photos={home.photos} />}
          </EditorCard>
        ))}
      </div>
    </>
  );
}

function SettingsCards({ home, open, onOpen, onSettings }: Props) {
  return (
    <>
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Back to the editor"
          onClick={() => onSettings(false)}
          className={ROUND_BUTTON}
        >
          <ArrowLeft size={18} />
        </button>
        <h1 className="text-[26px] leading-[30px] font-semibold">Edit preferences</h1>
      </div>

      <div className="mt-8 space-y-4">
        <EditorCard
          label="Listing status"
          isOpen={open === "Listing status"}
          onClick={() => onOpen("Listing status")}
        >
          <StatusLabel status={home.is_listed ? "Listed" : "Unlisted"} />
        </EditorCard>
        <EditorCard
          label="Remove listing"
          isOpen={open === "Remove listing"}
          onClick={() => onOpen("Remove listing")}
        >
          Permanently remove your listing
        </EditorCard>
      </div>
    </>
  );
}
