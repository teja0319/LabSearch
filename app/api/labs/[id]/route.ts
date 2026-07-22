import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Lab, { CRM_STATUSES } from "@/lib/models/Lab";
import { requireAny, requireOps, requireAdmin } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: RouteContext) {
  try {
    await requireAny(req);
    await dbConnect();
    const { id } = await ctx.params;
    const lab = await Lab.findById(id).lean();
    if (!lab) return NextResponse.json({ detail: "Lab not found" }, { status: 404 });

    return NextResponse.json({
      lab,
      crm: lab.crm || { status: "New Lead" },
      notes: (lab.notes || []).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()),
      sources: (lab.sources || []).slice(-10),
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireOps(req);
    await dbConnect();
    const { id } = await ctx.params;
    const lab = await Lab.findById(id);
    if (!lab) return NextResponse.json({ detail: "Lab not found" }, { status: 404 });

    const body = await req.json();
    const allowedFields = [
      "name", "address", "phone", "alt_phone", "whatsapp", "email",
      "website", "category", "home_collection", "working_hours", "remarks", "verified",
    ];

    const changes: Record<string, unknown> = {};
    for (const key of allowedFields) {
      if (body[key] !== undefined) {
        changes[key] = body[key];
      }
    }

    if (changes.verified) {
      changes.verified_by = user.email;
      changes.verified_at = new Date();
    }

    Object.assign(lab, changes);
    await lab.save();

    await audit(user.email, "lab_updated", "lab", id, changes);
    return NextResponse.json(lab);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}

export async function DELETE(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireAdmin(req);
    await dbConnect();
    const { id } = await ctx.params;
    const lab = await Lab.findByIdAndDelete(id);
    if (!lab) return NextResponse.json({ detail: "Lab not found" }, { status: 404 });
    await audit(user.email, "lab_deleted", "lab", id);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
