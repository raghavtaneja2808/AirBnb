"use client";

import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap } from "leaflet";
import { useEffect, useEffectEvent, useRef } from "react";

type Props = {
  /** Null shows the whole of India, without a pin. */
  position: { lat: number; lng: number } | null;
  onMove: (lat: number, lng: number) => void;
};

/** A map with a pin that always stays in the middle. The host drags the map under it. */
export function MapPicker({ position, onMove }: Props) {
  const box = useRef<HTMLDivElement>(null);

  // useEffectEvent: these may be used in the effect below without making it run again.
  const getStart = useEffectEvent(() => position);
  const sendMove = useEffectEvent(onMove);

  // Make the map once. The library needs a real element on the page, so it can't run earlier.
  useEffect(() => {
    let map: LeafletMap | null = null;
    let isGone = false; // the host may leave while the library is still downloading

    async function makeMap() {
      const leaflet = await import("leaflet");
      if (isGone || !box.current) return;

      const start = getStart();
      const newMap = leaflet.map(box.current, { zoomControl: false, scrollWheelZoom: "center" });
      if (start) newMap.setView([start.lat, start.lng], 13);
      else newMap.setView([22.5, 80], 4);
      leaflet.control.zoom({ position: "bottomright" }).addTo(newMap);
      leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(newMap);
      if (start) {
        newMap.on("moveend", () => {
          const middle = newMap.getCenter();
          sendMove(middle.lat, middle.lng);
        });
      }
      map = newMap;
    }
    makeMap();

    return () => {
      isGone = true;
      map?.remove();
    };
  }, []);

  return (
    <div className="relative isolate h-[420px] overflow-hidden rounded-2xl bg-[#e4e2dd] sm:h-[480px]">
      <div ref={box} role="region" aria-label="Map" className="h-full" />
      {position && (
        <div className="pointer-events-none absolute top-1/2 left-1/2 z-[500] -translate-1/2">
          <div className="map-home size-12" />
          <p className="absolute top-14 left-1/2 w-max -translate-x-1/2 rounded-lg bg-ink px-3 py-2 text-xs leading-4 font-medium text-white">
            Drag the map to move the pin
          </p>
        </div>
      )}
    </div>
  );
}
