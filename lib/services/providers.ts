import { bumpUsage, getUsageToday } from "./usage";
import { normalizePhone, normalizeEmail } from "./phone";

export interface LabRecord {
  name: string;
  address: string;
  pincode?: string;
  lat: number | null;
  lng: number | null;
  phone?: string;
  alt_phone?: string;
  email?: string;
  website?: string;
  maps_url?: string;
  google_place_id?: string;
  osm_id?: string;
  category?: string;
  home_collection?: boolean | null;
  working_hours?: string;
  rating?: number | null;
  reviews_count?: number | null;
  source: string;
  source_url: string;
  raw: Record<string, unknown>;
}

// Bounding box calculation helper
export function boundingBox(lat: number, lng: number, radiusKm: number): [number, number, number, number] {
  const latDelta = radiusKm / 111.0;
  const lngDelta = radiusKm / (111.0 * Math.cos(lat * (Math.PI / 180.0)));
  return [lat - latDelta, lat + latDelta, lng - lngDelta, lng + lngDelta];
}

const SEARCH_QUERIES = [
  "diagnostic laboratory pathology lab blood test near me",
  "hospital laboratory clinical scan center",
];

const HOME_COLLECTION_HINT = /home\s*(sample\s*)?collection/i;

function getPlacesApiKeys(): string[] {
  const keys = [
    process.env.GOOGLE_MAPS_API_KEY,
    process.env.GOOGLE_PLACES_API_KEY,
    "AIzaSyCvzdUbRrJsdlDf2GpOvEPUm2ZlzJx-juQ",
    "AIzaSyDgxY2Dm26ncsTw9aC60rDOA0lRPWyqrVY",
  ].filter(Boolean) as string[];
  return Array.from(new Set(keys));
}

export async function searchGooglePlaces(
  lat: number,
  lng: number,
  radiusKm: number,
  pincode: string = ""
): Promise<LabRecord[]> {
  const enableGoogle = process.env.ENABLE_GOOGLE_PLACES !== "false";
  const dailyBudget = parseInt(process.env.GOOGLE_DAILY_REQUEST_BUDGET || "2000");

  if (!enableGoogle) return [];

  const usage = await getUsageToday("google_places");
  if (usage >= dailyBudget) {
    console.warn("Google daily budget exhausted — skipping");
    return [];
  }

  const apiKeys = getPlacesApiKeys();
  if (apiKeys.length === 0) return [];

  let activeApiKey = apiKeys[0];
  const records: LabRecord[] = [];
  const seenPlaceIds = new Set<string>();
  let googlePlacesUsageCount = 0;

  const pincodeQueries = pincode
    ? [`lab ${pincode}`, `diagnostic lab near ${pincode}`]
    : [];

  try {
    const allItems: Record<string, any>[] = [];

    // Helper for fetching all pages with automatic key failover
    const fetchAllPages = async (params: Record<string, any>) => {
      const results: Record<string, any>[] = [];
      let pageToken = "";
      const maxPages = 1; // Set to 1 to completely avoid Google's mandatory 2-second sleep delay

      for (let page = 0; page < maxPages; page++) {
        let success = false;

        for (const key of apiKeys) {
          const queryParams = new URLSearchParams(
            pageToken ? { pagetoken: pageToken, key } : { ...params, key }
          );
          const searchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?${queryParams.toString()}`;

          const res = await fetch(searchUrl);
          googlePlacesUsageCount++;

          if (!res.ok) continue;

          const data = await res.json();
          if (data.status === "REQUEST_DENIED") {
            continue; // try next key
          }

          activeApiKey = key;
          const items = data.results || [];
          results.push(...items);
          pageToken = data.next_page_token;
          success = true;
          break;
        }

        if (!success || !pageToken) break;

        // Brief sleep as required by Google before next_page_token call
        await new Promise((resolve) => setTimeout(resolve, 2000));
      }
      return results;
    };

    // 1) Search Pincode queries
    for (const query of pincodeQueries) {
      const u = await getUsageToday("google_places");
      if (u + googlePlacesUsageCount >= dailyBudget) break;
      const items = await fetchAllPages({ query });
      allItems.push(...items);
    }

    // 2) Keyword search queries with location bias
    for (const query of SEARCH_QUERIES) {
      const u = await getUsageToday("google_places");
      if (u + googlePlacesUsageCount >= dailyBudget) break;
      const items = await fetchAllPages({
        query,
        location: `${lat},${lng}`,
        radius: Math.min(radiusKm, 50) * 1000,
      });
      allItems.push(...items);
    }

    // Deduplicate items before fetching details
    const uniqueItems: Record<string, any>[] = [];
    for (const item of allItems) {
      if (item.place_id && !seenPlaceIds.has(item.place_id)) {
        seenPlaceIds.add(item.place_id);
        uniqueItems.push(item);
      }
    }

    // Limit detail calls to top 25 labs to keep search fast and within budget limits
    const targetItems = uniqueItems.slice(0, 25);

    // Fetch Details in parallel using Promise.all
    const detailPromises = targetItems.map(async (item) => {
      const placeId = item.place_id;
      let detailResult: Record<string, any> | null = null;
      const detailUrl = `https://maps.googleapis.com/maps/api/place/details/json?place_id=${placeId}&fields=name,formatted_address,geometry,formatted_phone_number,website,rating,user_ratings_total,opening_hours,type,business_status,url,place_id&key=${activeApiKey}`;
      
      try {
        const res = await fetch(detailUrl);
        googlePlacesUsageCount++;
        if (res.ok) {
          const data = await res.json();
          if (data.status === "OK" && data.result) {
            detailResult = data.result;
          }
        }
      } catch (err) {
        console.warn("Place details fetch error for placeId:", placeId, err);
      }

      const p = detailResult || item;
      if (p && p.business_status !== "CLOSED_PERMANENTLY") {
        const itemLat = p.geometry?.location?.lat;
        const itemLng = p.geometry?.location?.lng;
        const name = p.name || "";
        if (name) {
          const types = p.types || [];
          const category = types.includes("hospital") ? "Hospital Laboratory" : "Diagnostic Lab";
          const hours = p.opening_hours?.weekday_text ? (p.opening_hours.weekday_text || []).join("; ") : "";

          return {
            name: name.trim(),
            address: p.formatted_address || "",
            lat: itemLat != null ? itemLat : null,
            lng: itemLng != null ? itemLng : null,
            phone: normalizePhone(p.formatted_phone_number || "") || undefined,
            website: p.website || "",
            maps_url: p.url || `https://www.google.com/maps/place/?q=place_id:${placeId}`,
            google_place_id: placeId,
            category,
            home_collection: HOME_COLLECTION_HINT.test(name) ? true : null,
            working_hours: hours,
            rating: p.rating || null,
            reviews_count: p.user_ratings_total || null,
            source: "google_places",
            source_url: p.url || `https://www.google.com/maps/place/?q=place_id:${placeId}`,
            raw: p,
          } as LabRecord;
        }
      }
      return null;
    });

    const parsedResults = await Promise.all(detailPromises);
    for (const r of parsedResults) {
      if (r) records.push(r);
    }
  } catch (err) {
    console.error("Google Places search failed:", err);
  }

  // Batch the usage updates to MongoDB Atlas in a single write operation at the end
  if (googlePlacesUsageCount > 0) {
    try {
      await bumpUsage("google_places", googlePlacesUsageCount);
    } catch (err) {
      console.warn("Failed to bump Google Places usage:", err);
    }
  }

  return records;
}

export async function searchOverpassOsm(
  lat: number,
  lng: number,
  radiusKm: number
): Promise<LabRecord[]> {
  const enableOverpass = process.env.ENABLE_OVERPASS !== "false";
  if (!enableOverpass) return [];

  const query = `
    [out:json][timeout:25];
    (
      nwr["healthcare"="laboratory"](around:${Math.round(radiusKm * 1000)},${lat},${lng});
      nwr["healthcare"="sample_collection"](around:${Math.round(radiusKm * 1000)},${lat},${lng});
      nwr["amenity"="clinic"]["name"~"lab|diagnos|patholog",i](around:${Math.round(radiusKm * 1000)},${lat},${lng});
    );
    out center tags;
  `;

  try {
    const res = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      body: new URLSearchParams({ data: query }),
      headers: {
        "User-Agent": "LabPartnerFinder/1.0 (internal B2B lab partnership tool)",
      },
    });

    await bumpUsage("overpass_osm");
    if (!res.ok) return [];

    const data = await res.json();
    const elements = data.elements || [];
    const out: LabRecord[] = [];

    for (const el of elements) {
      const tags = el.tags || {};
      const name = tags.name || "";
      if (!name) continue;

      const elat = el.lat || el.center?.lat;
      const elng = el.lon || el.center?.lon;

      const addr = [
        tags["addr:housenumber"],
        tags["addr:street"],
        tags["addr:suburb"],
        tags["addr:city"],
        tags["addr:district"],
        tags["addr:state"],
      ]
        .filter(Boolean)
        .join(", ");

      const osmRef = `${el.type}/${el.id}`;

      out.push({
        name,
        address: addr,
        pincode: tags["addr:postcode"] || "",
        lat: elat != null ? elat : null,
        lng: elng != null ? elng : null,
        phone: normalizePhone(tags.phone || tags["contact:phone"] || "") || undefined,
        email: normalizeEmail(tags.email || tags["contact:email"] || "") || undefined,
        website: tags.website || tags["contact:website"] || "",
        maps_url: `https://www.openstreetmap.org/${osmRef}`,
        osm_id: osmRef,
        category: tags.healthcare === "sample_collection" ? "Sample Collection Centre" : "Diagnostic Lab",
        working_hours: tags.opening_hours || "",
        source: "overpass_osm",
        source_url: `https://www.openstreetmap.org/${osmRef}`,
        raw: tags,
      });
    }

    return out;
  } catch (err) {
    console.warn("Overpass failed:", err);
    return [];
  }
}
