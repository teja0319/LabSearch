import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Lab, { CRM_STATUSES } from "@/lib/models/Lab";
import { requireAny, requireOps } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAny(req);
    await dbConnect();

    const url = new URL(req.url);
    const q = url.searchParams.get("q") || "";
    const status = url.searchParams.get("status") || "";
    const pincode = url.searchParams.get("pincode") || "";
    const verifiedParam = url.searchParams.get("verified");
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "100"), 500);
    const offset = parseInt(url.searchParams.get("offset") || "0");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: any = {};
    if (q) filter.name = { $regex: q, $options: "i" };
    if (pincode) filter.pincode = pincode;
    if (verifiedParam !== null && verifiedParam !== undefined && verifiedParam !== "") {
      filter.verified = verifiedParam === "true";
    }
    if (status) filter["crm.status"] = status;

    const labs = await Lab.find(filter)
      .sort({ updated_at: -1 })
      .skip(offset)
      .limit(limit)
      .lean();

    void user; // used for auth only
    return NextResponse.json(labs);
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
    const lab = await Lab.create({
      ...body,
      normalized_name: (body.name || "").toLowerCase().trim(),
      crm: { status: "New Lead", ...(body.crm || {}) },
    });

    await audit(user.email, "lab_created", "lab", lab._id.toString());
    return NextResponse.json(lab, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
