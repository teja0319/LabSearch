import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Lab, { CRM_STATUSES } from "@/lib/models/Lab";
import { requireOps } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireOps(req);
    await dbConnect();
    const { id } = await ctx.params;
    const lab = await Lab.findById(id);
    if (!lab) return NextResponse.json({ detail: "Lab not found" }, { status: 404 });

    const body = await req.json();
    if (body.status && !CRM_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { detail: `Status must be one of: ${CRM_STATUSES.join(", ")}` },
        { status: 422 }
      );
    }

    if (!lab.crm) lab.crm = { status: "New Lead" } as typeof lab.crm;
    Object.assign(lab.crm, body);
    lab.markModified("crm");
    await lab.save();

    await audit(user.email, "crm_updated", "lab", id, body);
    return NextResponse.json({ ok: true, status: lab.crm.status });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
