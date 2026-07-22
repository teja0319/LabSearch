import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import LabRegistration from "@/lib/models/LabRegistration";
import Lab from "@/lib/models/Lab";
import { requireOps } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";
import { geocodePincode } from "@/lib/services/geocode";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireOps(req);
    await dbConnect();
    const { id } = await ctx.params;

    const reg = await LabRegistration.findById(id);
    if (!reg) return NextResponse.json({ detail: "Registration not found" }, { status: 404 });
    if (reg.status === "approved") return NextResponse.json({ detail: "Already approved" }, { status: 409 });

    const geo = await geocodePincode(reg.pincode);
    const lab = await Lab.create({
      name: reg.lab_name,
      normalized_name: reg.lab_name.toLowerCase().trim(),
      address: reg.address,
      pincode: reg.pincode,
      lat: geo?.lat || null, lng: geo?.lng || null,
      phone: reg.phone, email: reg.email,
      home_collection: reg.home_collection,
      working_hours: reg.operating_hours,
      category: "Partner Laboratory (self-registered)",
      primary_source: "self_registration",
      verified: true, verified_by: user.email, verified_at: new Date(),
      remarks: `Self-registered. Accreditations: ${reg.accreditations}. Tests: ${reg.tests_processed.slice(0, 500)}`,
      confidence: 60,
      crm: {
        status: "Interested",
        contact_person: reg.contact_person,
        contact_mobile: reg.phone,
        contact_email: reg.email,
        serviceable_pincodes: reg.pincode,
        processing_capability: reg.tests_processed,
        commercial_notes: reg.commercial_interest,
      },
    });

    reg.status = "approved";
    reg.reviewed_by = user.email;
    reg.converted_lab_id = lab._id;
    await reg.save();

    await audit(user.email, "lab_registration_approved", "lab_registration", id, { lab_id: lab._id.toString() });
    return NextResponse.json({ ok: true, lab_id: lab._id });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
