import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import LabRegistration from "@/lib/models/LabRegistration";
import { normalizePhone, normalizeEmail, validPincode } from "@/lib/services/phone";
import { audit } from "@/lib/services/audit";

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const payload = await req.json();

    if (!payload.consent_accepted || !payload.terms_accepted) {
      return NextResponse.json(
        { detail: "Consent and terms acceptance are required" },
        { status: 422 }
      );
    }

    const phone = normalizePhone(payload.phone);
    if (!phone) {
      return NextResponse.json({ detail: "Invalid Indian phone number" }, { status: 422 });
    }

    if (!validPincode(payload.pincode)) {
      return NextResponse.json({ detail: "Invalid pincode" }, { status: 422 });
    }

    const reg = await LabRegistration.create({
      lab_name: String(payload.lab_name || "").trim(),
      contact_person: payload.contact_person || "",
      phone,
      email: normalizeEmail(payload.email || "") || "",
      address: payload.address || "",
      pincode: payload.pincode,
      serviceable_radius_km: payload.serviceable_radius_km || 20,
      home_collection: !!payload.home_collection,
      tests_processed: payload.tests_processed || "",
      accreditations: payload.accreditations || "",
      operating_hours: payload.operating_hours || "",
      commercial_interest: payload.commercial_interest || "",
      consent_accepted: true,
      terms_accepted: true,
    });

    await audit("public_registration", "laboratory_self_registered", "lab_registration", reg._id.toString());

    return NextResponse.json({
      ok: true,
      registration_id: reg._id.toString(),
      message: "Registration received. Our partnerships team will contact you.",
    }, { status: 201 });
  } catch (error) {
    console.error("Public lab registration failed:", error);
    return NextResponse.json({ detail: "Internal server error" }, { status: 500 });
  }
}
