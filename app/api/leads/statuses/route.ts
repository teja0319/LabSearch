import { NextRequest, NextResponse } from "next/server";
import { requireAny } from "@/lib/services/auth";
import { LEAD_STATUSES, LEAD_CONSENT } from "@/lib/models/CandidateLead";

export async function GET(req: NextRequest) {
  try {
    await requireAny(req);
    return NextResponse.json({
      statuses: LEAD_STATUSES,
      consent_statuses: LEAD_CONSENT,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ detail: msg }, { status: 401 });
  }
}
