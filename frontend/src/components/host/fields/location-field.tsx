import { MapPin } from "lucide-react";
import { CITIES } from "@/lib/cities";
import type { FieldProps } from "./field-props";
import { MapPicker } from "./map-picker";

/** The city, then the exact place on the map. */
export function LocationField({ home, onChange }: FieldProps) {
  function changeCity(name: string) {
    const place = CITIES.find((item) => item.city === name);
    if (place) onChange({ ...home, ...place }); // city, state, lat and lng
  }

  return (
    <div className="relative">
      {/* The key makes a new map for each city, so it starts in the right place. */}
      <MapPicker
        key={home.city}
        position={home.city ? { lat: home.lat, lng: home.lng } : null}
        onMove={(lat, lng) => onChange({ ...home, lat, lng })}
      />
      <label className="absolute inset-x-4 top-4 flex h-14 items-center gap-3 rounded-full bg-white px-5 shadow-panel sm:inset-x-8 sm:top-8">
        <MapPin size={22} className="shrink-0" aria-hidden="true" />
        <select
          aria-label="City"
          value={home.city}
          onChange={(event) => changeCity(event.target.value)}
          className="h-full w-full bg-transparent text-base outline-none"
        >
          <option value="" disabled>
            Choose your city
          </option>
          {CITIES.map(({ city, state }) => (
            <option key={city} value={city}>
              {city}, {state}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}
