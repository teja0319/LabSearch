import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Phlebotomist from "@/lib/models/Phlebotomist";
import { requireOps } from "@/lib/services/auth";
import { setAvailability } from "@/lib/services/phleb-search";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireOps(req);
    await dbConnect();
    const { id } = await ctx.params;

    const p = await Phlebotomist.findById(id);
    if (!p) return NextResponse.json({ detail: "Phlebotomist not found" }, { status: 404 });

    const body = await req.json();
    const { status } = body;

    try {
      await setAvailability(p, status);
    } catch (err: any) {
      return NextResponse.json({ detail: err.message }, { status: 422 });
    }

    await audit(user.email, "availability_updated", "phlebotomist", id, { status });
    return NextResponse.json({
      ok: true,
      status: p.availability_status,
      expires_at: p.availability_expires_at,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
