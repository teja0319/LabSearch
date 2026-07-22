import { NextRequest, NextResponse } from "next/server";
import { requireAny } from "@/lib/services/auth";
import { ASSIGNMENT_STATUSES } from "@/lib/models/Assignment";

export async function GET(req: NextRequest) {
  try {
    await requireAny(req);
    return NextResponse.json(ASSIGNMENT_STATUSES);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ detail: msg }, { status: 401 });
  }
}
