import { DoorOpen, House, type LucideIcon } from "lucide-react";
import { Choice } from "../choice";
import type { FieldProps } from "./field-props";

type Place = { value: string; title: string; text: string; icon: LucideIcon };

const PLACES: Place[] = [
  {
    value: "entire_home",
    title: "An entire place",
    text: "Guests have the whole place to themselves.",
    icon: House,
  },
  {
    value: "private_room",
    title: "A room",
    text: "Guests have their own room in a home, plus access to shared spaces.",
    icon: DoorOpen,
  },
];

/** The whole home, or one room in it. */
export function PlaceField({ home, onChange }: FieldProps) {
  return (
    <div className="space-y-3">
      {PLACES.map(({ value, title, text, icon: Icon }) => (
        <Choice
          key={value}
          isChosen={home.room_type === value}
          onClick={() => onChange({ ...home, room_type: value })}
          className="flex w-full items-center justify-between gap-6 p-6"
        >
          <span>
            <span className="block text-lg leading-[22px] font-medium">{title}</span>
            <span className="mt-1 block text-sm text-muted">{text}</span>
          </span>
          <Icon size={32} strokeWidth={1.5} className="shrink-0" aria-hidden="true" />
        </Choice>
      ))}
    </div>
  );
}
