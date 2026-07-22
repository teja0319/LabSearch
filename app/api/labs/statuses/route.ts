import { NextRequest, NextResponse } from "next/server";
import { requireAny } from "@/lib/services/auth";
import { CRM_STATUSES } from "@/lib/models/Lab";

export async function GET(req: NextRequest) {
  try {
    await requireAny(req);
    return NextResponse.json(CRM_STATUSES);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    return NextResponse.json({ detail: msg }, { status: 401 });
  }
}
