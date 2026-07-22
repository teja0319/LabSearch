import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Phlebotomist from "@/lib/models/Phlebotomist";
import PhlebInteraction from "@/lib/models/PhlebInteraction";
import { requireOps } from "@/lib/services/auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireOps(req);
    await dbConnect();
    const { id } = await ctx.params;

    const p = await Phlebotomist.findById(id);
    if (!p) return NextResponse.json({ detail: "Phlebotomist not found" }, { status: 404 });

    const body = await req.json();
    const interaction = await PhlebInteraction.create({
      ...body,
      phlebotomist_id: p._id,
      user_email: user.email,
    });

    if (body.consent_obtained) {
      if (!p.verification) p.verification = {} as any;
      p.verification.consent_received = true;
      p.verification.consent_at = new Date();
      p.markModified("verification");
      await p.save();
    }

    return NextResponse.json({ id: interaction._id.toString() }, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
