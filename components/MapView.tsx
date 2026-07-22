"use client";

import dynamic from "next/dynamic";

const MapInner = dynamic(() => import("./MapInner"), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-[#E1F1EF] text-[#0F766E] font-semibold">
      Loading Leaflet Map...
    </div>
  ),
});

interface MapViewProps {
  center: [number, number];
  radiusKm: number;
  labs: any[];
  phlebotomists: any[];
}

export default function MapView({ center, radiusKm, labs, phlebotomists }: MapViewProps) {
  return (
    <div className="w-full h-full rounded-[14px] overflow-hidden border border-[#DBE7E4]">
      <MapInner center={center} radiusKm={radiusKm} labs={labs} phlebotomists={phlebotomists} />
    </div>
  );
}
