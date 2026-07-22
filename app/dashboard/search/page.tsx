"use client";

import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import MapView from "@/components/MapView";

export default function NetworkSearch() {
  const [pincode, setPincode] = useState("");
  const [radius, setRadius] = useState(20);
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedLab, setSelectedLab] = useState<any>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setResults(null);

    if (!/^[1-9]\d{5}$/.test(pincode.trim())) {
      setError("Please enter a valid 6-digit Indian pincode.");
      return;
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("token");
      const res = await fetch("/api/search/combined", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ pincode: pincode.trim(), radius_km: radius }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Search failed");
      }

      setResults(data);
    } catch (err: any) {
      setError(err.message || "Failed to query network.");
    } finally {
      setLoading(false);
    }
  };

  const mapCenter: [number, number] = results?.lat && results?.lng
    ? [results.lat, results.lng]
    : [17.4375, 78.4483]; // fallback coordinates (e.g. Hyderabad)

  const labsList = results?.labs || [];
  const phlebsList = results?.phlebotomists || [];
  const combinations = results?.combinations || [];

  return (
    <DashboardLayout>
      <div className="space-y-8 text-[#0E2A32]">
        
        {/* Search Bar Row */}
        <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 shadow-sm">
          <form onSubmit={handleSearch} className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[200px]">
              <label className="block text-xs font-semibold text-[#41626D] mb-1">Indian Pincode *</label>
              <input
                type="text"
                placeholder="6-digit pincode"
                maxLength={6}
                value={pincode}
                onChange={(e) => setPincode(e.target.value)}
                required
                className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
              />
            </div>
            
            <div className="w-[180px]">
              <label className="block text-xs font-semibold text-[#41626D] mb-1">Search Radius</label>
              <select
                value={radius}
                onChange={(e) => setRadius(parseInt(e.target.value))}
                className="w-full px-3 py-2 border border-[#DBE7E4] rounded-[9px] text-[15px] focus:outline-[#0F766E] bg-white text-[#0E2A32]"
              >
                <option value="20">Within 20 km</option>
                <option value="30">Within 30 km</option>
                <option value="50">Within 50 km</option>
                <option value="100">Within 100 km</option>
              </select>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn primary bg-[#0F766E] hover:bg-[#0B5D57] border border-[#0F766E] text-white font-bold px-6 py-2.5 rounded-[10px] text-sm cursor-pointer disabled:opacity-50"
            >
              {loading ? "Searching..." : "Query Network"}
            </button>
          </form>
          
          {error && (
            <div className="bg-red-50 text-red-600 border border-red-200 text-xs font-semibold p-3 rounded-lg mt-4">
              {error}
            </div>
          )}
        </div>

        {/* Results Panel */}
        {results && (
          <div className="space-y-6">
            {/* Map Row - Full Width */}
            <div className="bg-white border border-[#DBE7E4] rounded-2xl p-4 shadow-sm h-[400px] relative">
              <MapView
                center={mapCenter}
                radiusKm={results.radius_used_km || radius}
                labs={labsList}
                phlebotomists={phlebsList}
              />
            </div>

            {/* Optimal collection pairings - Full Width */}
            <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-base mb-4 text-[#0F766E]">Optimal collection pairings</h3>
              <div className="space-y-3">
                {combinations.map((c: any, idx: number) => (
                  <div key={idx} className="p-4 border border-[#DBE7E4] bg-[#F6FAF9]/30 rounded-xl space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        Feasibility: {c.feasibility_score}%
                      </span>
                      <span className="text-[#41626D]">Est. travel: {c.estimated_travel_km} km</span>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="text-[#41626D] font-semibold mb-0.5">Recommended Lab</p>
                        <p className="font-bold text-[#0E2A32]">{c.lab_name} ({c.lab_distance_km} km)</p>
                      </div>
                      <div>
                        <p className="text-[#41626D] font-semibold mb-0.5">Phlebotomist</p>
                        <p className="font-bold text-[#0E2A32]">{c.phlebotomist_name} ({c.phlebotomist_distance_km} km)</p>
                      </div>
                    </div>
                  </div>
                ))}
                {combinations.length === 0 && (
                  <p className="text-xs text-[#41626D] text-center py-4">No recommended pairings found in this radius.</p>
                )}
              </div>
            </div>

            {/* Labs Match List - Full Width */}
            <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-base mb-4">Nearby Laboratories ({labsList.length})</h3>
              <div className="divide-y divide-[#DBE7E4] pr-1 space-y-4">
                {labsList.map((row: any, idx: number) => {
                  const [lab, dist] = row;
                  const mapsUrl = lab.maps_url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(lab.name + ' ' + (lab.address || ''))}`;
                  return (
                    <div 
                      key={idx} 
                      onClick={() => setSelectedLab({ lab, dist })}
                      className="py-4 px-3 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs hover:bg-[#F6FAF9]/50 rounded-xl cursor-pointer transition-colors"
                    >
                      <div className="space-y-1 flex-1">
                        <h4 className="font-bold text-[#0E2A32] text-sm">{lab.name}</h4>
                        <p className="text-[#41626D]">{lab.address}</p>
                        {lab.phone && <p className="text-[#0F766E] font-semibold">📞 {lab.phone}</p>}
                        <div>
                          <a
                            href={mapsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 text-[11px] font-bold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-lg mt-2 transition-colors cursor-pointer border border-teal-100"
                          >
                            🗺️ Open on Google Maps
                          </a>
                        </div>
                      </div>
                      <div className="text-left md:text-right flex md:flex-col items-center md:items-end gap-3 md:gap-1">
                        <span className="inline-block px-3 py-1 rounded bg-[#E1F1EF] text-[#0F766E] font-bold">
                          {dist} km
                        </span>
                        <p className="text-[10px] text-[#41626D]">Confidence: {lab.confidence}%</p>
                      </div>
                    </div>
                  );
                })}
                {labsList.length === 0 && (
                  <p className="text-xs text-[#41626D] text-center py-6">No laboratories found in this radius.</p>
                )}
              </div>
            </div>

            {/* Phlebotomists Match List - Full Width */}
            <div className="bg-white border border-[#DBE7E4] rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-base mb-4">Available Phlebotomists ({phlebsList.length})</h3>
              <div className="divide-y divide-[#DBE7E4] pr-1 space-y-4">
                {phlebsList.map((row: any, idx: number) => {
                  const [p, dist, score] = row;
                  return (
                    <div key={idx} className="py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
                      <div className="space-y-1">
                        <h4 className="font-bold text-[#0E2A32] text-sm">{p.full_name}</h4>
                        <p className="text-[#41626D]">{p.qualification} • {p.availability_status}</p>
                        <p className="text-[#41626D] font-semibold">Contact: {p.mobile_masked}</p>
                      </div>
                      <div className="text-left md:text-right flex md:flex-col items-center md:items-end gap-3 md:gap-1">
                        <span className="inline-block px-3 py-1 rounded bg-[#E1F1EF] text-[#0F766E] font-bold">
                          {dist} km
                        </span>
                        <p className="text-[10px] text-[#41626D]">Rank Score: {score}</p>
                      </div>
                    </div>
                  );
                })}
                {phlebsList.length === 0 && (
                  <p className="text-xs text-[#41626D] text-center py-6">No available phlebotomists found in this radius.</p>
                )}
              </div>
            </div>

          </div>
        )}

        {/* Sidebar Detail Drawer */}
        {selectedLab && (
          <>
            {/* Backdrop Overlay */}
            <div 
              className="fixed inset-0 bg-black/25 z-40 transition-opacity" 
              onClick={() => setSelectedLab(null)}
            />
            {/* Drawer Container */}
            <div className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-50 flex flex-col h-full border-l border-[#DBE7E4] text-[#0E2A32] transition-transform transform translate-x-0 duration-300">
              {/* Header */}
              <div className="flex justify-between items-center p-6 border-b border-[#DBE7E4] bg-[#F6FAF9]/20">
                <h3 className="font-bold text-lg text-[#0F766E]">Laboratory details</h3>
                <button 
                  onClick={() => setSelectedLab(null)}
                  className="p-2 hover:bg-[#E1F1EF] rounded-full transition-colors text-[#41626D] hover:text-[#0E2A32] cursor-pointer text-sm font-bold w-8 h-8 flex items-center justify-center"
                >
                  ✕
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div>
                  <h4 className="font-bold text-xl mb-1 text-[#0E2A32]">{selectedLab.lab.name}</h4>
                  <span className="inline-block px-2.5 py-1 rounded bg-[#E1F1EF] text-[#0F766E] font-bold text-xs">
                    {selectedLab.dist} km away
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <h5 className="text-xs font-semibold text-[#41626D] mb-1">📍 Address</h5>
                    <p className="text-sm text-[#0E2A32] leading-relaxed">{selectedLab.lab.address || "No address details available."}</p>
                  </div>

                  {selectedLab.lab.phone && (
                    <div>
                      <h5 className="text-xs font-semibold text-[#41626D] mb-1">📞 Contact phone</h5>
                      <a 
                        href={`tel:${selectedLab.lab.phone}`} 
                        className="text-sm font-bold text-[#0F766E] hover:underline"
                      >
                        {selectedLab.lab.phone}
                      </a>
                    </div>
                  )}

                  {selectedLab.lab.website && (
                    <div>
                      <h5 className="text-xs font-semibold text-[#41626D] mb-1">🌐 Website</h5>
                      <a 
                        href={selectedLab.lab.website} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-sm text-[#0F766E] hover:underline break-all"
                      >
                        {selectedLab.lab.website}
                      </a>
                    </div>
                  )}

                  {selectedLab.lab.working_hours && (
                    <div>
                      <h5 className="text-xs font-semibold text-[#41626D] mb-1">🕒 Working Hours</h5>
                      <p className="text-sm text-[#0E2A32] whitespace-pre-line">{selectedLab.lab.working_hours}</p>
                    </div>
                  )}

                  {selectedLab.lab.rating && (
                    <div>
                      <h5 className="text-xs font-semibold text-[#41626D] mb-1">⭐ Rating & Reviews</h5>
                      <p className="text-sm font-bold text-[#0E2A32]">
                        {selectedLab.lab.rating} / 5 ({selectedLab.lab.reviews_count || 0} reviews)
                      </p>
                    </div>
                  )}

                  <div>
                    <h5 className="text-xs font-semibold text-[#41626D] mb-1">🔍 Verification details</h5>
                    <p className="text-sm text-[#0E2A32]">Confidence score: <span className="font-bold text-[#0F766E]">{selectedLab.lab.confidence}%</span></p>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-6 border-t border-[#DBE7E4] bg-[#F6FAF9]/50">
                <a
                  href={selectedLab.lab.maps_url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedLab.lab.name + ' ' + (selectedLab.lab.address || ''))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex justify-center items-center gap-2 text-sm font-bold text-white bg-[#0F766E] hover:bg-[#0B5D57] px-4 py-3 rounded-xl transition-colors cursor-pointer text-center"
                >
                  🗺️ Get Directions on Google Maps
                </a>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
