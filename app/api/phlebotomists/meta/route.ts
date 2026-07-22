import { NextRequest, NextResponse } from "next/server";
import { requireAny } from "@/lib/services/auth";
import { PHLEB_STATUSES, AVAILABILITY_STATUSES, QUALIFICATIONS, DOC_TYPES } from "@/lib/models/Phlebotomist";
import { ALLOWED_RADII_KM } from "@/lib/services/phone";

export async function GET(req: NextRequest) {
  try {
    await requireAny(req);
    return NextResponse.json({
      statuses: PHLEB_STATUSES,
      availability_statuses: AVAILABILITY_STATUSES,
      qualifications: QUALIFICATIONS,
      doc_types: DOC_TYPES,
      allowed_radii_km: [...ALLOWED_RADII_KM],
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ detail: msg }, { status: 401 });
  }
}
