import dbConnect from "@/lib/mongodb";
import { ILab } from "@/lib/models/Lab";
import { IPhlebotomist, AVAILABLE_STATES } from "@/lib/models/Phlebotomist";
import { haversineKm } from "./haversine";
import { searchPhlebotomists } from "./phleb-search";
import { searchPincode, isStale } from "./search-engine";

export function labMatchScore(
  lab: ILab,
  distPatient: number,
  distPhleb: number,
  radius: number
): number {
  let s = 0;
  // distance to patient
  s += 25 * Math.max(0.0, 1 - distPatient / Math.max(radius, 0.1));
  // distance from phlebotomist
  s += 15 * Math.max(0.0, 1 - distPhleb / Math.max(radius, 0.1));
  // valid contact
  s += lab.phone ? 15 : 0;
  // operating hours known
  s += lab.working_hours ? 5 : 0;
  // home collection support
  s += lab.home_collection ? 10 : 0;

  const crm = lab.crm;
  if (crm) {
    s += crm.processing_capability ? 5 : 0;
    if (crm.status === "Active Partner") {
      s += 10;
    } else if (
      ["Agreement Pending", "Commercials Shared", "Negotiation in Progress", "Interested"].includes(crm.status)
    ) {
      s += 5;
    }
    s += (crm.home_collection_charge != null || crm.pickup_charge != null) ? 3 : 0;
    s += crm.tat ? 2 : 0;
  }

  s += 5 * ((lab.rating || 0) / 5);
  s += !isStale(lab) ? 5 : 0;

  return Math.round(Math.min(s, 100) * 100) / 100;
}

export function feasibilityScore(
  phlebScore: number,
  labScore: number,
  p: IPhlebotomist,
  totalTravelKm: number,
  radius: number,
  lab: ILab
): number {
  let s = 0;

  // candidate availability (0-20)
  s += p.availability_status === "Available Now" ? 20 :
       AVAILABLE_STATES.includes(p.availability_status) ? 14 : 4;

  // total travel distance (0-20): patient->phleb + phleb->lab
  s += 20 * Math.max(0.0, 1 - totalTravelKm / Math.max(2 * radius, 0.1));

  // laboratory readiness (0-20)
  s += 20 * (labScore / 100);

  // contact validity (0-10)
  s += p.mobile ? 5 : 0;
  s += lab.phone ? 5 : 0;

  // commercial feasibility (0-10)
  const charge = p.commercials?.charge_home_collection;
  s += (charge != null && charge <= 300) ? 10 : (charge != null) ? 5 : 3;

  // verification status (0-10)
  const v = p.verification;
  const fullyVerified = !!(v?.mobile_verified && v?.identity_verified &&
    v?.qualification_verified && v?.consent_received);
  s += fullyVerified ? 10 : (v?.mobile_verified) ? 5 : 0;

  // previous performance (0-5)
  const perf = p.performance;
  s += perf ? 5 * ((perf.reliability_score || 50) / 100) : 2;

  // serviceability (0-5)
  if (p.last_active_at) {
    const diffTime = Math.abs(Date.now() - new Date(p.last_active_at).getTime());
    const days = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (days <= 7) s += 5;
  }

  return Math.round(Math.min(s, 100) * 100) / 100;
}

export async function combinedSearch(
  db: any, // db parameter kept for method signature parity
  pincode: string,
  radiusKm: number,
  userEmail: string = "",
  maxCombos: number = 10
): Promise<any> {
  await dbConnect();
  
  const labResult = await searchPincode(pincode, radiusKm, userEmail, false);
  const geo = labResult.geo;
  const labs = labResult.results; // [{ lab, distanceKm }]
  const phlebs = await searchPhlebotomists(geo.lat, geo.lng, radiusKm); // [{ phlebotomist, distanceKm, score }]

  const combos: any[] = [];
  for (const { phlebotomist: p, distanceKm: pDist, score: pScore } of phlebs.slice(0, 8)) {
    for (const { lab, distanceKm: lDist } of labs.slice(0, 8)) {
      if (lab.lat == null || lab.lng == null || p.lat == null || p.lng == null) continue;
      const pToLab = Math.round(haversineKm(p.lat, p.lng, lab.lat, lab.lng) * 100) / 100;
      const totalTravel = Math.round((pDist + pToLab) * 100) / 100;
      const lScore = labMatchScore(lab, lDist, pToLab, radiusKm);
      const score = feasibilityScore(pScore, lScore, p, totalTravel, radiusKm, lab);
      const charge = p.commercials?.charge_home_collection || null;

      combos.push({
        phlebotomist_id: p._id.toString(),
        phlebotomist_name: p.full_name,
        phlebotomist_qualification: p.qualification,
        phlebotomist_distance_km: pDist,
        phlebotomist_availability: p.availability_status,
        phlebotomist_score: pScore,
        lab_id: lab._id.toString(),
        lab_name: lab.name,
        lab_distance_km: Math.round(lDist * 100) / 100,
        lab_score: lScore,
        phleb_to_lab_km: pToLab,
        estimated_travel_km: totalTravel,
        estimated_collection_charge: charge,
        feasibility_score: score,
      });
    }
  }

  combos.sort((a, b) => b.feasibility_score - a.feasibility_score);

  // Keep the best pairing per phlebotomist
  const seen = new Set<string>();
  const best: any[] = [];
  for (const c of combos) {
    if (seen.has(c.phlebotomist_id)) continue;
    seen.add(c.phlebotomist_id);
    best.push(c);
    if (best.length >= maxCombos) break;
  }

  // Format labs & phlebs output to match search results structure
  return {
    geo,
    radius_used: radiusKm,
    labs: labs.map((r: any) => [r.lab, r.distanceKm]),
    phlebotomists: phlebs.map((r: any) => [r.phlebotomist, r.distanceKm, r.score]),
    combinations: best
  };
}
