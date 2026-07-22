import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import SearchHistory from "@/lib/models/SearchHistory";
import { requireAny } from "@/lib/services/auth";
import { geocodePincode } from "@/lib/services/geocode";
import { searchPhlebotomists } from "@/lib/services/phleb-search";
import { validPincode, maskMobile, ALLOWED_RADII_KM } from "@/lib/services/phone";

export async function POST(req: NextRequest) {
  try {
    const user = await requireAny(req);
    await dbConnect();

    const body = await req.json();
    const { pincode, radius_km = 20 } = body;

    if (!validPincode(pincode)) {
      return NextResponse.json(
        { detail: "Enter a valid 6-digit Indian pincode (cannot start with 0)" },
        { status: 422 }
      );
    }
    if (!ALLOWED_RADII_KM.includes(radius_km)) {
      return NextResponse.json(
        { detail: `radius_km must be one of ${ALLOWED_RADII_KM.join(", ")} (max 100)` },
        { status: 422 }
      );
    }

    const geo = await geocodePincode(pincode);
    if (!geo) {
      return NextResponse.json({ detail: `Could not locate pincode ${pincode}` }, { status: 404 });
    }

    const rows = await searchPhlebotomists(geo.lat, geo.lng, radius_km);

    await SearchHistory.create({
      pincode,
      user_email: user.email,
      radius_used_km: radius_km,
      results_count: rows.length,
      search_type: "phlebotomists",
      status: rows.length > 0 ? "ok" : "no_results",
    });

    return NextResponse.json({
      pincode,
      lat: geo.lat,
      lng: geo.lng,
      radius_used_km: radius_km,
      count: rows.length,
      phlebotomists: rows.map(({ phlebotomist: p, distanceKm, score }) => {
        const v = p.verification || {};
        const perf = p.performance || {};
        const fullyVerified = !!(v.mobile_verified && v.identity_verified && v.qualification_verified && v.consent_received);
        return {
          ...p.toObject(),
          mobile_masked: maskMobile(p.mobile),
          mobile: undefined,
          verified: fullyVerified,
          average_rating: perf.average_rating || null,
          reliability_score: perf.reliability_score || null,
          expected_charge: p.commercials?.charge_home_collection || null,
          distance_km: distanceKm,
          match_score: score,
        };
      }),
    });
  } catch (error: any) {
    const msg = error.message || "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
