import dbConnect from "@/lib/mongodb";
import Lab, { ILab } from "@/lib/models/Lab";
import SearchCache from "@/lib/models/SearchCache";
import SearchHistory from "@/lib/models/SearchHistory";
import LabSource from "@/lib/models/Lab"; // Embedded in Lab now, but we can log sources
import { geocodePincode } from "./geocode";
import { haversineKm } from "./haversine";
import { normalizePhone, normalizeEmail, validateRadius } from "./phone";
import { searchGooglePlaces, searchOverpassOsm, LabRecord, boundingBox } from "./providers";

const STOPWORDS = new Set([
  "the", "lab", "labs", "laboratory", "laboratories", "diagnostic",
  "diagnostics", "centre", "center", "clinic", "pathology",
  "pvt", "ltd", "private", "limited", "and", "&"
]);

export function normalizeName(name: string): string {
  const tokens = name.toLowerCase().replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
  const core = tokens.filter((t) => !STOPWORDS.has(t));
  return [...(core.length > 0 ? core : tokens)].sort().join(" ");
}

export function levenshtein(a: string, b: string): number {
  const matrix = Array.from({ length: b.length + 1 }, (_, i) => [i]);
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;

  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b[i - 1] === a[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1, // substitution
          matrix[i][j - 1] + 1,     // insertion
          matrix[i - 1][j] + 1      // deletion
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

export function tokenSortRatio(s1: string, s2: string): number {
  const c1 = normalizeName(s1);
  const c2 = normalizeName(s2);
  if (c1.length === 0 && c2.length === 0) return 100;
  const maxLength = Math.max(c1.length, c2.length);
  return Math.round((1 - levenshtein(c1, c2) / maxLength) * 100);
}

export function computeConfidence(lab: Partial<ILab>): number {
  let score = 0;
  if (lab.phone) score += 30;
  if (lab.verified) score += 40;
  if (lab.fetched_at && new Date(lab.fetched_at).getTime() > Date.now() - 30 * 24 * 60 * 60 * 1000) {
    score += 15;
  }
  if (lab.rating != null) score += 10;
  if (lab.email || lab.website) score += 5;
  return Math.min(score, 100);
}

export function isStale(lab: Partial<ILab>): boolean {
  if (lab.verified) return false;
  if (!lab.fetched_at) return true;
  return new Date(lab.fetched_at).getTime() < Date.now() - 30 * 24 * 60 * 60 * 1000;
}

export function rankScore(lab: Partial<ILab>, distanceKm: number, maxRadius: number): number {
  const d = Math.max(0.0, 1 - distanceKm / Math.max(maxRadius, 0.1));
  let s = 40 * d;
  s += lab.phone ? 20 : 0;
  s += lab.home_collection ? 15 : 0;
  s += 10 * ((lab.rating || 0) / 5);
  s += 5 * Math.min(Math.log10((lab.reviews_count || 0) + 1) / 3, 1);
  s += !isStale(lab) ? 5 : 0;
  s += lab.verified ? 5 : 0;
  return s;
}

async function findExisting(rec: LabRecord, phoneE164: string | null): Promise<any | null> {
  if (rec.google_place_id) {
    const hit = await Lab.findOne({ google_place_id: rec.google_place_id });
    if (hit) return hit;
  }
  if (rec.osm_id) {
    const hit = await Lab.findOne({ osm_id: rec.osm_id });
    if (hit) return hit;
  }
  if (phoneE164) {
    const hit = await Lab.findOne({ phone: phoneE164 });
    if (hit) return hit;
  }

  if (rec.lat == null || rec.lng == null) return null;

  // Proximity check (<300m) with fuzzy name match
  const nname = normalizeName(rec.name);
  const [lat0, lat1, lng0, lng1] = boundingBox(rec.lat, rec.lng, 0.4);

  const candidates = await Lab.find({
    lat: { $gte: lat0, $lte: lat1 },
    lng: { $gte: lng0, $lte: lng1 }
  });

  for (const c of candidates) {
    if (c.lat == null || c.lng == null) continue;
    if (haversineKm(rec.lat, rec.lng, c.lat, c.lng) > 0.3) continue;
    if (tokenSortRatio(nname, c.normalized_name) >= 85) return c;
  }

  return null;
}

export async function upsertRecord(rec: LabRecord): Promise<any> {
  const phone = normalizePhone(rec.phone || "") || "";
  const email = normalizeEmail(rec.email || "") || "";
  const lab = await findExisting(rec, phone || null);
  const now = new Date();

  if (!lab) {
    const newLab = new Lab({
      name: rec.name.trim(),
      normalized_name: normalizeName(rec.name),
      crm: { status: phone ? "Contact Details Available" : "New Lead" }
    });

    Object.assign(newLab, {
      address: rec.address || "",
      pincode: rec.pincode || "",
      lat: rec.lat,
      lng: rec.lng,
      phone,
      alt_phone: normalizePhone(rec.alt_phone || "") || "",
      email,
      website: rec.website || "",
      maps_url: rec.maps_url || "",
      google_place_id: rec.google_place_id || "",
      osm_id: rec.osm_id || "",
      category: rec.category || "Diagnostic Lab",
      home_collection: rec.home_collection,
      working_hours: rec.working_hours || "",
      rating: rec.rating,
      reviews_count: rec.reviews_count,
      primary_source: rec.source,
      source_url: rec.source_url,
      fetched_at: now,
      confidence: computeConfidence(newLab.toObject())
    });

    newLab.sources.push({
      source: rec.source,
      source_url: rec.source_url,
      raw: rec.raw,
      fetched_at: now
    });

    await newLab.save();
    return newLab;
  }

  // Update existing lab
  if (!lab.verified) {
    lab.name = rec.name.trim() || lab.name;
    lab.normalized_name = normalizeName(lab.name);
    lab.address = rec.address || lab.address;
    lab.pincode = rec.pincode || lab.pincode;
    if (rec.lat != null) lab.lat = rec.lat;
    if (rec.lng != null) lab.lng = rec.lng;
    lab.phone = phone || lab.phone;
    lab.alt_phone = normalizePhone(rec.alt_phone || "") || lab.alt_phone;
    lab.email = email || lab.email;
    lab.website = rec.website || lab.website;
    lab.working_hours = rec.working_hours || lab.working_hours;
    lab.category = rec.category || lab.category;
    if (rec.home_collection !== undefined) lab.home_collection = rec.home_collection;
  }

  lab.maps_url = rec.maps_url || lab.maps_url;
  lab.google_place_id = rec.google_place_id || lab.google_place_id;
  lab.osm_id = rec.osm_id || lab.osm_id;
  if (rec.rating != null) lab.rating = rec.rating;
  if (rec.reviews_count != null) lab.reviews_count = rec.reviews_count;
  lab.primary_source = lab.primary_source || rec.source;
  lab.source_url = rec.source_url || rec.source_url;
  lab.fetched_at = now;
  lab.confidence = computeConfidence(lab.toObject());

  lab.sources.push({
    source: rec.source,
    source_url: rec.source_url,
    raw: rec.raw,
    fetched_at: now
  });

  await lab.save();
  return lab;
}

export async function searchPincode(
  pincode: string,
  radiusKm: number = 20,
  userEmail: string = "",
  logHistory: boolean = true
): Promise<any> {
  await dbConnect();
  const radius = validateRadius(radiusKm);

  const geo = await geocodePincode(pincode);
  if (!geo) {
    if (logHistory) {
      await SearchHistory.create({
        pincode, user_email: userEmail,
        radius_used_km: radius, status: "error",
        results_count: 0
      });
    }
    throw new Error(`Could not locate pincode ${pincode}`);
  }

  // Cache check
  const cacheTtlDays = parseInt(process.env.SEARCH_CACHE_TTL_DAYS || "25");
  const cached = await SearchCache.findOne({ pincode, radius_km: radius });
  let rows: any[] = [];
  let fromCache = false;

  if (cached && new Date(cached.created_at).getTime() > Date.now() - cacheTtlDays * 24 * 60 * 60 * 1000) {
    fromCache = true;
    rows = await Lab.find({ _id: { $in: cached.lab_ids } });
  } else {
    // Run provider discovery
    if (cached) {
      await SearchCache.deleteOne({ _id: cached._id });
    }

    const gPlaces = await searchGooglePlaces(geo.lat, geo.lng, radius, pincode);
    console.log(`[search-engine] Google Places returned ${gPlaces.length} records for pincode=${pincode}`);
    const osmPlaces = await searchOverpassOsm(geo.lat, geo.lng, radius);
    console.log(`[search-engine] Overpass returned ${osmPlaces.length} records`);

    const providerRecords = [...gPlaces, ...osmPlaces];
    const upsertPromises = providerRecords.map(async (rec) => {
      try {
        await upsertRecord(rec);
        return true;
      } catch (err) {
        console.error("Provider record upsert failed:", err);
        return false;
      }
    });
    const upsertResults = await Promise.all(upsertPromises);
    const upsertedCount = upsertResults.filter(Boolean).length;
    console.log(`[search-engine] Upserted ${upsertedCount} of ${providerRecords.length} records`);

    // Prefilter by bounding box query in Mongo
    const [lat0, lat1, lng0, lng1] = boundingBox(geo.lat, geo.lng, radius);
    console.log(`[search-engine] Bounding box: lat=${lat0.toFixed(4)}-${lat1.toFixed(4)}, lng=${lng0.toFixed(4)}-${lng1.toFixed(4)}`);
    rows = await Lab.find({
      lat: { $gte: lat0, $lte: lat1 },
      lng: { $gte: lng0, $lte: lng1 }
    });
    console.log(`[search-engine] Bounding box query found ${rows.length} labs`);
  }

  const labsWithDistance: { lab: any; distanceKm: number }[] = [];
  for (const lab of rows) {
    if (lab.lat == null || lab.lng == null) continue;
    const d = haversineKm(geo.lat, geo.lng, lab.lat, lab.lng);
    if (d <= radius) {
      labsWithDistance.push({ lab, distanceKm: Math.round(d * 100) / 100 });
    }
  }

  if (!fromCache) {
    const labIds = labsWithDistance.map((r) => r.lab._id.toString());
    await SearchCache.findOneAndUpdate(
      { pincode, radius_km: radius },
      { pincode, radius_km: radius, lab_ids: labIds, created_at: new Date() },
      { upsert: true }
    );
  }

  // Sort by ranking score
  labsWithDistance.sort((a, b) => {
    return rankScore(b.lab, b.distanceKm, radius) - rankScore(a.lab, a.distanceKm, radius);
  });

  // Limit to max results
  const maxResults = parseInt(process.env.MAX_RESULTS || "10");
  const results = labsWithDistance.slice(0, maxResults);

  if (logHistory) {
    await SearchHistory.create({
      pincode, user_email: userEmail,
      radius_used_km: radius,
      results_count: results.length,
      from_cache: fromCache,
      search_type: "labs",
      status: results.length > 0 ? "ok" : "no_results"
    });
  }

  return { geo, radius_used: radius, from_cache: fromCache, results };
}
