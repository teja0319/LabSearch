"use client";

import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet marker icons issue in React
// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface MapInnerProps {
  center: [number, number];
  radiusKm: number;
  labs: any[];
  phlebotomists: any[];
}

function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

export default function MapInner({ center, radiusKm, labs, phlebotomists }: MapInnerProps) {
  // custom marker icons to differentiate labs and phlebotomists
  const labIcon = new L.Icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  const phlebIcon = new L.Icon({
    iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
    shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
  });

  return (
    <MapContainer
      center={center}
      zoom={11}
      style={{ height: "100%", width: "100%" }}
    >
      <ChangeView center={center} />
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Circle
        center={center}
        radius={radiusKm * 1000}
        pathOptions={{ color: "#0F766E", fillColor: "#0F766E", fillOpacity: 0.1 }}
      />
      
      {/* Labs markers */}
      {labs.map((row: any) => {
        const lab = Array.isArray(row) ? row[0] : row;
        if (lab.lat == null || lab.lng == null) return null;
        return (
          <Marker key={`lab-${lab._id || lab.id}`} position={[lab.lat, lab.lng]} icon={labIcon}>
            <Popup>
              <div className="text-sm font-sans">
                <strong className="text-[#0E2A32]">{lab.name}</strong>
                <p className="my-1 text-xs text-[#41626D]">{lab.address}</p>
                <div className="flex gap-2 text-xs">
                  <span className="bg-[#E1F1EF] text-[#0F766E] px-1.5 py-0.5 rounded font-semibold">Lab</span>
                  {lab.phone && <span className="text-[#41626D]">{lab.phone}</span>}
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}

      {/* Phlebotomists markers */}
      {phlebotomists.map((row: any) => {
        const p = Array.isArray(row) ? row[0] : row;
        if (p.lat == null || p.lng == null) return null;
        return (
          <Marker key={`phleb-${p._id || p.id}`} position={[p.lat, p.lng]} icon={phlebIcon}>
            <Popup>
              <div className="text-sm font-sans">
                <strong className="text-[#0E2A32]">{p.full_name}</strong>
                <p className="my-1 text-xs text-[#41626D]">{p.qualification} • {p.availability_status}</p>
                <div className="flex gap-2 text-xs">
                  <span className="bg-red-50 text-red-700 px-1.5 py-0.5 rounded font-semibold">Phlebotomist</span>
                  <span className="text-[#41626D]">Rating: {p.average_rating || "N/A"}</span>
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}
