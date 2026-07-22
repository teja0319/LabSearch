import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Phlebotomist from "@/lib/models/Phlebotomist";
import { requireOps } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireOps(req);
    await dbConnect();
    const { id } = await ctx.params;

    const p = await Phlebotomist.findById(id);
    if (!p) return NextResponse.json({ detail: "Phlebotomist not found" }, { status: 404 });

    if (p.do_not_contact) {
      return NextResponse.json({ detail: "This profile is marked Do Not Contact" }, { status: 403 });
    }

    await audit(user.email, "contact_viewed", "phlebotomist", id, { name: p.full_name });

    return NextResponse.json({
      id: p._id.toString(),
      full_name: p.full_name,
      mobile: p.mobile,
      whatsapp: p.whatsapp || p.mobile,
      email: p.email,
      address: p.address,
      emergency_contact: user.role === "admin" ? p.emergency_contact : "",
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
