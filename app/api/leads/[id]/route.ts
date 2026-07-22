import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import CandidateLead, { LEAD_STATUSES } from "@/lib/models/CandidateLead";
import { requireOps } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireOps(req);
    await dbConnect();
    const { id } = await ctx.params;

    const lead = await CandidateLead.findById(id);
    if (!lead) return NextResponse.json({ detail: "Lead not found" }, { status: 404 });

    const body = await req.json();
    if (body.status && !LEAD_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { detail: `Status must be one of: ${LEAD_STATUSES.join(", ")}` },
        { status: 422 }
      );
    }

    const allowedFields = [
      "name", "professional_category", "listed_location", "pincode", "listed_contact",
      "contact_publicly_provided", "source_platform", "source_url", "status",
      "consent_status", "contact_status", "conversion_status", "verification_status", "remarks"
    ];

    const changes: Record<string, unknown> = {};
    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        (lead as any)[field] = body[field];
        changes[field] = body[field];
      }
    }

    await lead.save();
    await audit(user.email, "lead_updated", "lead", id, changes);

    return NextResponse.json(lead);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
