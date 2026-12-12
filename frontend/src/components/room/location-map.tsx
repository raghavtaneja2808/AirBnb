"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useRef } from "react";

/**
 * A map of the area around the home. The map library is large, so it is downloaded only when
 * the visitor gets close to this part of the page.
 */
export function LocationMap({ lat, lng, label }: { lat: number; lng: number; label: string }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let removeMap = () => {};
    let isGone = false; // the visitor may leave while the library is still downloading

    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const { circle, divIcon, map, marker, tileLayer } = await import("leaflet");
        if (isGone) return;

        // Scrolling the page past the map shouldn't zoom it, or drag it on a touch screen.
        const view = map(box.current!, {
          scrollWheelZoom: false,
          dragging: !window.matchMedia("(pointer: coarse)").matches,
        }).setView([lat, lng], 14);
        view.zoomControl.setPosition("topright");
        tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 17,
          attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        }).addTo(view);
        circle([lat, lng], {
          radius: 800,
          stroke: false,
          fillColor: "#ff385c",
          fillOpacity: 0.15,
        }).addTo(view);
        marker([lat, lng], {
          icon: divIcon({ className: "map-home", iconSize: [48, 48] }),
          interactive: false,
          keyboard: false,
        }).addTo(view);
        removeMap = () => view.remove();
      },
      { rootMargin: "400px" },
    );
    observer.observe(box.current!);
    return () => {
      isGone = true;
      observer.disconnect();
      removeMap();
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
