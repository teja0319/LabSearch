import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Phlebotomist from "@/lib/models/Phlebotomist";
import { requireOps } from "@/lib/services/auth";
import { encryptValue } from "@/lib/services/crypto";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireOps(req);
    await dbConnect();
    const { id } = await ctx.params;

    const p = await Phlebotomist.findById(id);
    if (!p) return NextResponse.json({ detail: "Phlebotomist not found" }, { status: 404 });

    if (!p.commercials) {
      p.commercials = {} as any;
    }

    const body = await req.json();
    const allowedFields = [
      "charge_home_collection", "charge_per_km", "min_daily_guarantee",
      "camp_day_rate", "half_day_rate", "full_day_rate", "transport_charge",
      "negotiated_rate", "payment_preference"
    ];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        (p.commercials as any)[field] = body[field];
      }
    }

    if (body.bank_details !== undefined) {
      if (user.role !== "admin") {
        return NextResponse.json({ detail: "Only admins may record bank details" }, { status: 403 });
      }
      p.commercials.bank_details_enc = encryptValue(body.bank_details);
    }

    if (body.upi_id !== undefined) {
      if (user.role !== "admin") {
        return NextResponse.json({ detail: "Only admins may record UPI details" }, { status: 403 });
      }
      p.commercials.upi_id_enc = encryptValue(body.upi_id);
    }

    p.commercials.updated_at = new Date();
    p.markModified("commercials");
    await p.save();

    await audit(user.email, "phlebotomist_commercials_updated", "phlebotomist", id);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
