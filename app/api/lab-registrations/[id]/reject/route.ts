import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import LabRegistration from "@/lib/models/LabRegistration";
import { requireOps } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireOps(req);
    await dbConnect();
    const { id } = await ctx.params;

    const reg = await LabRegistration.findById(id);
    if (!reg) return NextResponse.json({ detail: "Registration not found" }, { status: 404 });
    if (reg.status === "approved") return NextResponse.json({ detail: "Already approved" }, { status: 409 });

    reg.status = "rejected";
    reg.reviewed_by = user.email;
    await reg.save();

    await audit(user.email, "lab_registration_rejected", "lab_registration", id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
