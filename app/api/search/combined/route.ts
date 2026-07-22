import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import SearchHistory from "@/lib/models/SearchHistory";
import { requireAny } from "@/lib/services/auth";
import { validPincode, ALLOWED_RADII_KM } from "@/lib/services/phone";
import { combinedSearch } from "@/lib/services/matching";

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

    const result = await combinedSearch(null, pincode, radius_km, user.email);
    const geo = result.geo;

    await SearchHistory.create({
      pincode,
      user_email: user.email,
      radius_used_km: radius_km,
      results_count: result.combinations.length,
      search_type: "combined",
      status: result.combinations.length > 0 ? "ok" : "no_results",
    });

    return NextResponse.json({
      pincode,
      lat: geo.lat,
      lng: geo.lng,
      radius_used_km: radius_km,
      labs: result.labs,
      phlebotomists: result.phlebotomists,
      combinations: result.combinations,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
