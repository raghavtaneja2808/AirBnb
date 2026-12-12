import { PROPERTY_TYPES } from "@/lib/property-types";
import { Choice } from "../choice";
import type { FieldProps } from "./field-props";

/** House, flat, villa... */
export function TypeField({ home, onChange }: FieldProps) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {PROPERTY_TYPES.map(({ name, icon: Icon }) => (
        <Choice
          key={name}
          isChosen={home.property_type === name}
          onClick={() => onChange({ ...home, property_type: name })}
        >
          <Icon size={30} strokeWidth={1.5} aria-hidden="true" />
          <span className="mt-3 block font-medium">{name}</span>
        </Choice>
      ))}
    </div>
  );
}
