"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";

export function OfficeMap({
  latitude,
  longitude,
  officeName,
}: {
  latitude: number;
  longitude: number;
  officeName: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const map = L.map(el).setView([latitude, longitude], 16);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19,
    }).addTo(map);

    const marker = L.circleMarker([latitude, longitude], {
      radius: 10,
      color: "#b91c1c",
      fillColor: "#ef4444",
      fillOpacity: 0.85,
      weight: 3,
    }).addTo(map);

    marker.bindPopup(`<strong>${officeName}</strong>`).openPopup();

    return () => {
      map.remove();
    };
  }, [latitude, longitude, officeName]);

  return (
    <div
      ref={containerRef}
      className="h-64 w-full rounded-xl border border-slate-200 overflow-hidden z-0"
    />
  );
}
