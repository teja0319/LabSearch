import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import CandidateLead, { LEAD_STATUSES, LEAD_CONSENT } from "@/lib/models/CandidateLead";
import { requireAny, requireOps } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";

export async function GET(req: NextRequest) {
  try {
    await requireAny(req);
    await dbConnect();

    const url = new URL(req.url);
    const status = url.searchParams.get("status") || "";
    const q = url.searchParams.get("q") || "";
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "100"), 500);
    const offset = parseInt(url.searchParams.get("offset") || "0");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: any = {};
    if (status) filter.status = status;
    if (q) filter.name = { $regex: q, $options: "i" };

    const rows = await CandidateLead.find(filter)
      .sort({ _id: -1 })
      .skip(offset)
      .limit(limit)
      .lean();

    return NextResponse.json(rows);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireOps(req);
    await dbConnect();

    const body = await req.json();
    if (!body.name || !body.source_platform) {
      return NextResponse.json({ detail: "name and source_platform are required" }, { status: 422 });
    }

    const lead = await CandidateLead.create({
      ...body,
      added_by: user.email,
    });

    await audit(user.email, "lead_created", "lead", lead._id.toString());
    return NextResponse.json(lead, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
