import dbConnect from "@/lib/mongodb";
import Phlebotomist, { IPhlebotomist, AVAILABLE_STATES } from "@/lib/models/Phlebotomist";
import { haversineKm } from "./haversine";
import { boundingBox } from "./providers";

const QUALIFICATION_WEIGHT: Record<string, number> = {
  "Certified Phlebotomist": 10, "DMLT": 9, "BMLT": 9, "B.Sc. Nursing": 8,
  "M.Sc. Nursing": 8, "GNM": 7, "ANM": 6, "Lab Technician": 7,
  "MLT Student": 4, "Nursing Student": 4, "Other Healthcare Qualification": 3,
};

const AVAILABILITY_WEIGHT: Record<string, number> = {
  "Available Now": 20, "Available Today": 16, "Available Tomorrow": 12,
  "Available This Week": 8, "Busy": 2, "On Assignment": 2,
  "Temporarily Unavailable": 0, "Not Accepting Assignments": 0,
};

export async function expireStaleAvailability(): Promise<void> {
  await dbConnect();
  const now = new Date();
  const stale = await Phlebotomist.find({
    availability_status: "Available Now",
    availability_expires_at: { $ne: null, $lt: now }
  });

  for (const p of stale) {
    p.availability_status = "Available This Week";
    p.availability_expires_at = null;
    await p.save();
  }
}

export async function setAvailability(p: IPhlebotomist, status: string): Promise<void> {
  await dbConnect();
  const now = new Date();
  const expiryHours = parseInt(process.env.AVAILABILITY_EXPIRY_HOURS || "12");

  p.availability_status = status;
  p.availability_updated_at = now;
  p.last_active_at = now;

  if (status === "Available Now") {
    p.availability_expires_at = new Date(now.getTime() + expiryHours * 60 * 60 * 1000);
  } else {
    p.availability_expires_at = null;
  }
  await p.save();
}

export function phlebRankScore(p: IPhlebotomist, distanceKm: number, radius: number): number {
  let s = 0;

  // 1. availability (0-20)
  s += AVAILABILITY_WEIGHT[p.availability_status] || 0;

  // 2. distance (0-18)
  s += 18 * Math.max(0.0, 1 - distanceKm / Math.max(radius, 0.1));

  // 3. verification (0-14)
  const v = p.verification;
  if (v) {
    s += v.mobile_verified ? 4 : 0;
    s += v.identity_verified ? 4 : 0;
    s += v.qualification_verified ? 3 : 0;
    s += v.skill_assessment_completed ? 3 : 0;
  }

  // 4. blood collection experience (0-10)
  s += Math.min(p.blood_collection_experience_years || 0, 5) * 2;

  // 5. qualification (0-10)
  s += QUALIFICATION_WEIGHT[p.qualification] || 3;

  // 6. previous performance (0-8)
  const perf = p.performance;
  if (perf) {
    s += 8 * ((perf.reliability_score || 50) / 100);
  }

  // 7. rating (0-6)
  if (perf && perf.average_rating != null) {
    s += 6 * (perf.average_rating / 5);
  }

  // 8. valid contact (0-4)
  s += p.mobile ? 4 : 0;

  // 9. last active (0-4)
  if (p.last_active_at) {
    const diffTime = Math.abs(Date.now() - new Date(p.last_active_at).getTime());
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    s += days <= 2 ? 4 : days <= 7 ? 2 : days <= 30 ? 1 : 0;
  }

  // 10. willingness to travel (0-3)
  s += (p.own_vehicle || p.two_wheeler || p.willing_bike_travel) ? 3 : 0;

  // 11. preferred hours defined (0-1)
  s += p.preferred_hours ? 1 : 0;

  // 12. expected charge (0-2)
  const charge = p.commercials?.charge_home_collection;
  if (charge != null) {
    s += charge <= 150 ? 2 : charge <= 300 ? 1 : 0;
  }

  return Math.round(Math.min(s, 100) * 100) / 100;
}

export async function searchPhlebotomists(
  lat: number,
  lng: number,
  radiusKm: number,
  onlyVerified: boolean = false,
  onlyAvailable: boolean = false,
  limit: number = 25
): Promise<{ phlebotomist: IPhlebotomist; distanceKm: number; score: number }[]> {
  await dbConnect();
  await expireStaleAvailability();

  const [lat0, lat1, lng0, lng1] = boundingBox(lat, lng, radiusKm);

  const query = await Phlebotomist.find({
    status: { $in: ["Approved", "Active"] },
    do_not_contact: false,
    lat: { $ne: null, $gte: lat0, $lte: lat1 },
    lng: { $ne: null, $gte: lng0, $lte: lng1 }
  });

  const out: { phlebotomist: IPhlebotomist; distanceKm: number; score: number }[] = [];

  for (const p of query) {
    if (p.lat == null || p.lng == null) continue;
    const d = haversineKm(lat, lng, p.lat, p.lng);
    if (d > radiusKm) continue;

    // Respect the candidate's own travel radius
    if (p.max_travel_radius_km && d > p.max_travel_radius_km) continue;

    if (onlyAvailable && !AVAILABLE_STATES.includes(p.availability_status)) continue;

    const fullyVerified = !!(p.verification?.mobile_verified && p.verification?.identity_verified &&
      p.verification?.qualification_verified && p.verification?.consent_received);
    if (onlyVerified && !fullyVerified) continue;

    const dist = Math.round(d * 100) / 100;
    out.push({
      phlebotomist: p,
      distanceKm: dist,
      score: phlebRankScore(p, dist, radiusKm)
    });
  }

  out.sort((a, b) => b.score - a.score);
  return out.slice(0, limit);
}
