import type { RoomType } from "@/lib/filters";

const OPTIONS: { label: string; value: RoomType | null }[] = [
  { label: "Any type", value: null },
  { label: "Room", value: "private_room" },
  { label: "Entire home", value: "entire_home" },
];

type Props = { chosen: RoomType | null; onChoose: (roomType: RoomType | null) => void };

/** Three buttons joined together, of which exactly one is chosen. */
export function TypeOfPlace({ chosen, onChoose }: Props) {
  return (
    <div className="flex rounded-2xl border border-line bg-surface p-1">
      {OPTIONS.map((option) => (
        <button
          key={option.label}
          type="button"
          aria-pressed={option.value === chosen}
          onClick={() => onChoose(option.value)}
          className={`h-14 flex-1 rounded-xl border text-base leading-5 font-medium transition-colors ${
            option.value === chosen
              ? "border-ink bg-white shadow-sm"
              : "border-transparent text-muted hover:text-ink"
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
