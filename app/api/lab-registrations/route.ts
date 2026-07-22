import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import LabRegistration from "@/lib/models/LabRegistration";
import { requireAny } from "@/lib/services/auth";

export async function GET(req: NextRequest) {
  try {
    await requireAny(req);
    await dbConnect();

    const url = new URL(req.url);
    const status = url.searchParams.get("status") || "";
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "100"), 500);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: any = {};
    if (status) filter.status = status;

    const rows = await LabRegistration.find(filter)
      .sort({ _id: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json(rows);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
