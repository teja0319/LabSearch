import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Phlebotomist from "@/lib/models/Phlebotomist";
import { requireOps } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireOps(req);
    await dbConnect();
    const { id } = await ctx.params;

    const p = await Phlebotomist.findById(id);
    if (!p) return NextResponse.json({ detail: "Phlebotomist not found" }, { status: 404 });

    if (!p.verification) {
      p.verification = {} as any;
    }

    const body = await req.json();
    const allowedFields = [
      "mobile_verified", "email_verified", "identity_verified", "qualification_verified",
      "certificate_verified", "address_verified", "police_verification", "background_verification",
      "training_completed", "skill_assessment_completed", "remarks",
    ];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        (p.verification as any)[field] = body[field];
      }
    }

    p.verification.verified_by = user.email;
    p.verification.verified_at = new Date();
    p.verification.updated_at = new Date();

    const fullyVerified = !!(p.verification.mobile_verified && p.verification.identity_verified &&
      p.verification.qualification_verified && p.verification.consent_received);

    // Auto advance status
    if (
      fullyVerified &&
      ["Registration Completed", "Documents Pending", "Verification Pending", "Skill Assessment Pending"].includes(p.status)
    ) {
      p.status = "Approved";
    }

    p.markModified("verification");
    await p.save();

    await audit(user.email, "phlebotomist_verified", "phlebotomist", id, body);
    return NextResponse.json({ ok: true, fully_verified: fullyVerified, status: p.status });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
