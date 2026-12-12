import { CounterRow } from "@/components/ui/counter-row";
import type { FieldProps } from "./field-props";

/** How many guests, bedrooms, beds and bathrooms. */
export function BasicsField({ home, onChange }: FieldProps) {
  return (
    <ul className="divide-y divide-divider">
      <CounterRow
        label="Guests"
        count={home.max_guests}
        min={1}
        canAdd={home.max_guests < 16}
        onChange={(count) => onChange({ ...home, max_guests: count })}
      />
      <CounterRow
        label="Bedrooms"
        count={home.bedrooms}
        min={1}
        canAdd={home.bedrooms < 20}
        onChange={(count) => onChange({ ...home, bedrooms: count })}
      />
      <CounterRow
        label="Beds"
        count={home.beds}
        min={1}
        canAdd={home.beds < 20}
        onChange={(count) => onChange({ ...home, beds: count })}
      />
      <CounterRow
        label="Bathrooms"
        count={home.bathrooms}
        min={1}
        canAdd={home.bathrooms < 20}
        onChange={(count) => onChange({ ...home, bathrooms: count })}
      />
    </ul>
  );
}
