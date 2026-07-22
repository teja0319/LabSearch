import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Phlebotomist from "@/lib/models/Phlebotomist";
import { requireAdmin } from "@/lib/services/auth";
import { decryptValue } from "@/lib/services/crypto";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireAdmin(req);
    await dbConnect();
    const { id } = await ctx.params;

    const p = await Phlebotomist.findById(id);
    if (!p) return NextResponse.json({ detail: "Phlebotomist not found" }, { status: 404 });

    const c = p.commercials;
    await audit(user.email, "payment_details_viewed", "phlebotomist", id);

    return NextResponse.json({
      bank_details: c?.bank_details_enc ? decryptValue(c.bank_details_enc) : "",
      upi_id: c?.upi_id_enc ? decryptValue(c.upi_id_enc) : "",
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
