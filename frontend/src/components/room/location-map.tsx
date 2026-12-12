"use client";

import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap } from "leaflet";
import { useEffect, useRef } from "react";

type Props = { lat: number; lng: number; label: string };

/**
 * A map of the area around the home. The map library is large, so it is downloaded only when
 * the visitor gets close to this part of the page.
 */
export function LocationMap({ lat, lng, label }: Props) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let map: LeafletMap | null = null;
    let isGone = false; // the visitor may leave while the library is still downloading

    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const leaflet = await import("leaflet");
        if (isGone || !box.current) return;

        // Scrolling the page past the map shouldn't zoom it, or drag it on a touch screen.
        map = leaflet.map(box.current, {
          scrollWheelZoom: false,
          dragging: !window.matchMedia("(pointer: coarse)").matches,
        });
        map.setView([lat, lng], 14);
        map.zoomControl.setPosition("topright");

        // The map pictures, then the pink circle, then the house in the middle.
        leaflet.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 17,
          attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(map);
        leaflet.circle([lat, lng], {
          radius: 800,
          stroke: false,
          fillColor: "#ff385c",
          fillOpacity: 0.15,
        }).addTo(map);
        leaflet.marker([lat, lng], {
          icon: leaflet.divIcon({ className: "map-home", iconSize: [48, 48] }),
          interactive: false,
          keyboard: false,
        }).addTo(map);
      },
      { rootMargin: "400px" }, // start a little before it comes into view
    );
    if (box.current) observer.observe(box.current);

    return () => {
      isGone = true;
      observer.disconnect();
      map?.remove();
    };
  }, [lat, lng]);

  return (
    <div
      ref={box}
      role="region"
      aria-label={`Map of ${label}`}
      // "isolate" keeps the map's own layers below our bars and pop-ups.
      className="isolate h-[320px] overflow-hidden rounded-2xl bg-[#e4e2dd] sm:h-[480px]"
    />
  );
}
