import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Phlebotomist from "@/lib/models/Phlebotomist";
import { requireAdmin } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireAdmin(req);
    await dbConnect();
    const { id } = await ctx.params;

    const p = await Phlebotomist.findById(id);
    if (!p) return NextResponse.json({ detail: "Phlebotomist not found" }, { status: 404 });

    const body = await req.json();
    const reason = body.reason || "";

    p.status = "Blacklisted";
    p.do_not_contact = true;
    p.internal_remarks = (p.internal_remarks + `\nBlacklisted by ${user.email}: ${reason}`).trim();
    await p.save();

    await audit(user.email, "phlebotomist_blacklisted", "phlebotomist", id, { reason });
    return NextResponse.json({ ok: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
