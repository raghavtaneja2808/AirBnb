import { Choice } from "@/components/host/choice";
import { toggle } from "@/lib/filters";
import { PROPERTY_TYPES } from "@/lib/property-types";

type Props = { chosen: string[]; onChange: (propertyTypes: string[]) => void };

/** House, flat, villa... Guests can choose several, and a home of any of them will do. */
export function PropertyTypeTiles({ chosen, onChange }: Props) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {PROPERTY_TYPES.map(({ name, icon: Icon }) => (
        <Choice
          key={name}
          isChosen={chosen.includes(name)}
          onClick={() => onChange(toggle(chosen, name))}
        >
          <Icon size={28} strokeWidth={1.5} aria-hidden="true" />
          <span className="mt-6 block font-medium">{name}</span>
        </Choice>
      ))}
    </div>
  );
}
