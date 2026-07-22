import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import SearchHistory from "@/lib/models/SearchHistory";
import { requireAny } from "@/lib/services/auth";

export async function GET(req: NextRequest) {
  try {
    await requireAny(req);
    await dbConnect();

    const url = new URL(req.url);
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "50"), 500);

    const rows = await SearchHistory.find()
      .sort({ _id: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json(rows.map((r) => ({
      pincode: r.pincode,
      user: r.user_email,
      radius_km: r.radius_used_km,
      results: r.results_count,
      from_cache: r.from_cache,
      type: r.search_type,
      status: r.status,
      at: r.created_at,
    })));
  } catch (error: any) {
    const msg = error.message || "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
