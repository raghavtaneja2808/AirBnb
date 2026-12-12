"use client";

import Link from "next/link";
import { useState } from "react";
import { DESTINATIONS } from "@/lib/destinations";

const TABS: { label: string; cities: string[] }[] = [
  { label: "Popular", cities: DESTINATIONS.map(({ city }) => city) },
  { label: "Beach", cities: ["Goa", "Mumbai"] },
  { label: "Mountains", cities: ["Manali", "Munnar"] },
  { label: "Heritage", cities: ["Udaipur", "Munnar"] },
  { label: "Cities", cities: ["Mumbai", "Bengaluru", "Udaipur"] },
];

export function Inspiration() {
  const [selected, setSelected] = useState(TABS[0]);

  return (
    <section>
      <h2 className="text-[22px] leading-[26px] font-medium">Inspiration for future getaways</h2>
      <div className="no-scrollbar mt-4 flex gap-8 overflow-x-auto border-b border-line">
        {TABS.map((tab) => (
          <button
            key={tab.label}
            type="button"
            aria-pressed={tab === selected}
            onClick={() => setSelected(tab)}
            className="border-b-2 border-transparent py-3 font-medium whitespace-nowrap text-muted hover:text-ink aria-pressed:border-ink aria-pressed:text-ink"
          >
            {tab.label}
          </button>
        ))}
      </div>
      <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-6">
        {DESTINATIONS.filter(({ city }) => selected.cities.includes(city)).map(({ city, homes }) => (
          <li key={city}>
            <Link href={`/s?location=${city}`} className="block">
              <span className="block font-medium">{city}</span>
              <span className="block text-muted">{homes}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
