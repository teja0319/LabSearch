import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import { requireAny } from "@/lib/services/auth";
import { searchPincode } from "@/lib/services/search-engine";
import { validPincode, ALLOWED_RADII_KM } from "@/lib/services/phone";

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

    const result = await searchPincode(pincode, radius_km, user.email, true);
    
    return NextResponse.json({
      pincode,
      lat: result.geo.lat,
      lng: result.geo.lng,
      radius_used_km: result.radius_used,
      from_cache: result.from_cache,
      count: result.results.length,
      labs: result.results.map((r: any) => ({
        ...r.lab.toObject(),
        distance_km: r.distanceKm,
        stale: false, // staleness checks already performed inside search-engine
        crm_status: r.lab.crm?.status || null,
      })),
    });
  } catch (error: any) {
    const msg = error.message || "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
