import dbConnect from "@/lib/mongodb";
import Pincode from "@/lib/models/Pincode";
import { bumpUsage } from "./usage";

export interface GeoResult {
  lat: number;
  lng: number;
  district?: string;
  state?: string;
}

/**
 * Geocode an Indian pincode.
 * Order: DB cache → Google Geocoding API → Google Places geocode fallback → Nominatim (free).
 * This mirrors the Python backend's geocode_pincode() logic exactly.
 */
export async function geocodePincode(pincode: string): Promise<GeoResult | null> {
  await dbConnect();

  // 1. Check DB cache first
  const cached = await Pincode.findOne({ pincode });
  if (cached) {
    return { lat: cached.lat, lng: cached.lng, district: cached.district, state: cached.state };
  }

  // 2. Try Google Geocoding API (most reliable for Indian pincodes)
  const googleResult = await _googleGeocode(pincode);
  if (googleResult) {
    await bumpUsage("google_geocoding");
    await _cacheResult(pincode, googleResult);
    return googleResult;
  }

  // 3. Fallback: Google Places Text Search geocode
  const placesResult = await _googlePlacesGeocode(pincode);
  if (placesResult) {
    await bumpUsage("google_places_geocode");
    await _cacheResult(pincode, placesResult);
    return placesResult;
  }

  // 4. Final fallback: Nominatim (free, no API key needed)
  const nominatimResult = await _nominatimGeocode(pincode);
  if (nominatimResult) {
    await _cacheResult(pincode, nominatimResult);
    return nominatimResult;
  }

  return null;
}

/** Get keys to try for Geocoding */
function getGeocodingKeys(): string[] {
  const keys = [
    process.env.GOOGLE_GEOCODING_API_KEY,
    process.env.GOOGLE_MAPS_API_KEY,
    "AIzaSyDgxY2Dm26ncsTw9aC60rDOA0lRPWyqrVY",
    "AIzaSyCvzdUbRrJsdlDf2GpOvEPUm2ZlzJx-juQ"
  ].filter(Boolean) as string[];
  return Array.from(new Set(keys));
}

/** Get keys to try for Places API */
function getPlacesKeys(): string[] {
  const keys = [
    process.env.GOOGLE_MAPS_API_KEY,
    process.env.GOOGLE_GEOCODING_API_KEY,
    "AIzaSyCvzdUbRrJsdlDf2GpOvEPUm2ZlzJx-juQ",
    "AIzaSyDgxY2Dm26ncsTw9aC60rDOA0lRPWyqrVY"
  ].filter(Boolean) as string[];
  return Array.from(new Set(keys));
}

/** Google Geocoding API — uses the components filter for precise pincode matching */
async function _googleGeocode(pincode: string): Promise<(GeoResult & { source: string }) | null> {
  const keys = getGeocodingKeys();

  for (const key of keys) {
    try {
      const url = `https://maps.googleapis.com/maps/api/geocode/json?components=postal_code:${pincode}|country:IN&key=${key}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) continue;

      const data = await res.json();
      if (data.status === "REQUEST_DENIED") {
        continue; // Try next key if this key doesn't have Geocoding API enabled
      }
      if (data.status !== "OK" || !data.results?.length) {
        continue;
      }

      const result = data.results[0];
      const loc = result.geometry.location;
      let district = "";
      let state = "";

      for (const comp of result.address_components || []) {
        if (
          comp.types.includes("administrative_area_level_3") ||
          comp.types.includes("locality")
        ) {
          district = district || comp.long_name;
        }
        if (comp.types.includes("administrative_area_level_1")) {
          state = comp.long_name;
        }
      }

      return { lat: loc.lat, lng: loc.lng, district, state, source: "google_geocoding" };
    } catch (err) {
      console.error("Google Geocoding failed for pincode", pincode, err);
    }
  }

  return null;
}

/** Google Places Text Search — fallback geocoder when Geocoding API fails */
async function _googlePlacesGeocode(pincode: string): Promise<(GeoResult & { source: string }) | null> {
  const keys = getPlacesKeys();

  for (const key of keys) {
    try {
      const query = `${pincode}, India`;
      const url = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(query)}&key=${key}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) continue;

      const data = await res.json();
      if (data.status === "REQUEST_DENIED") {
        continue;
      }
      if (data.status !== "OK" || !data.results?.length) {
        continue;
      }

      const result = data.results[0];
      const loc = result.geometry.location;

      return { lat: loc.lat, lng: loc.lng, district: "", state: "", source: "google_places_geocode" };
    } catch (err) {
      console.error("Google Places geocode failed for pincode", pincode, err);
    }
  }

  return null;
}

/** Nominatim (OpenStreetMap) — free, no API key, 1 req/s rate limit */
async function _nominatimGeocode(pincode: string): Promise<(GeoResult & { source: string }) | null> {
  try {
    const url = `https://nominatim.openstreetmap.org/search?postalcode=${pincode}&country=India&format=json&limit=1`;
    const res = await fetch(url, {
      headers: { "User-Agent": "MediReach-Network/2.0" },
      cache: "no-store",
    });
    if (!res.ok) return null;

    const data = await res.json();
    if (data.length === 0) return null;

    const { lat, lon, display_name } = data[0];
    const parsedLat = parseFloat(lat);
    const parsedLng = parseFloat(lon);

    // Parse district/state from display_name
    const parts = (display_name || "").split(",").map((s: string) => s.trim());
    const district = parts.length > 1 ? parts[parts.length - 3] || "" : "";
    const state = parts.length > 2 ? parts[parts.length - 2] || "" : "";

    return { lat: parsedLat, lng: parsedLng, district, state, source: "nominatim" };
  } catch (err) {
    console.error("Nominatim geocoding failed for pincode", pincode, err);
    return null;
  }
}

/** Persist geocode result to Pincode collection for permanent caching */
async function _cacheResult(pincode: string, result: GeoResult & { source: string }): Promise<void> {
  try {
    await Pincode.findOneAndUpdate(
      { pincode },
      {
        pincode,
        lat: result.lat,
        lng: result.lng,
        district: result.district || "",
        state: result.state || "",
        source: result.source,
        fetched_at: new Date(),
      },
      { upsert: true }
    );
  } catch (err) {
    console.error("Failed to cache pincode geocode result:", err);
  }
}
