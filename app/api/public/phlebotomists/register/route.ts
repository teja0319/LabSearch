import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Phlebotomist from "@/lib/models/Phlebotomist";
import { normalizePhone, normalizeEmail, validPincode } from "@/lib/services/phone";
import { geocodePincode } from "@/lib/services/geocode";
import { verifyRegistrationToken } from "@/lib/services/otp";
import { audit } from "@/lib/services/audit";

const REQUIRED_CONSENTS = [
  "confirm_accurate", "confirm_voluntary", "consent_contact",
  "understand_no_guarantee", "consent_internal_sharing",
  "understand_not_public", "consent_documents_verification",
  "privacy_policy_accepted", "terms_accepted",
];

const CONSENT_VERSION = "2026-07-v1";

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const payload = await req.json();

    // 1. Consent checks
    const missing = REQUIRED_CONSENTS.filter((c) => !payload[c]);
    if (missing.length > 0) {
      return NextResponse.json(
        { detail: `All consent confirmations are required (missing: ${missing.join(", ")})` },
        { status: 422 }
      );
    }

    // 2. Mobile validation
    const mobile = normalizePhone(payload.mobile);
    if (!mobile) {
      return NextResponse.json({ detail: "Enter a valid Indian mobile number" }, { status: 422 });
    }

    // 3. OTP verification token check
    if (!verifyRegistrationToken(payload.registration_token, mobile)) {
      return NextResponse.json(
        { detail: "Mobile verification expired or invalid — verify OTP again" },
        { status: 403 }
      );
    }

    // 4. Pincode validation
    if (!validPincode(payload.pincode)) {
      return NextResponse.json({ detail: "Invalid pincode" }, { status: 422 });
    }

    // 5. Duplicate check
    const existing = await Phlebotomist.findOne({ mobile });
    if (existing) {
      return NextResponse.json(
        { detail: "An application with this mobile number already exists" },
        { status: 409 }
      );
    }

    const geo = await geocodePincode(payload.pincode);
    const now = new Date();

    const phleb = await Phlebotomist.create({
      full_name: String(payload.full_name || "").trim(),
      mobile,
      whatsapp: normalizePhone(payload.whatsapp || "") || "",
      email: normalizeEmail(payload.email || "") || "",
      gender: payload.gender || "",
      address: payload.address || "",
      city: payload.city || "",
      district: payload.district || "",
      state: payload.state || "",
      pincode: payload.pincode,
      lat: geo?.lat || null,
      lng: geo?.lng || null,
      occupation: payload.occupation || "",
      qualification: payload.qualification || "",
      institution: payload.institution || "",
      year_of_completion: payload.year_of_completion || null,
      student_status: payload.student_status || "graduate",
      phlebotomy_certified: !!payload.phlebotomy_certified,
      total_experience_years: payload.total_experience_years || 0,
      blood_collection_experience_years: payload.blood_collection_experience_years || 0,
      home_collection_experience: !!payload.home_collection_experience,
      corporate_camp_experience: !!payload.corporate_camp_experience,
      hospital_experience: !!payload.hospital_experience,
      lab_experience: !!payload.lab_experience,
      languages: payload.languages || "",
      employment_type: payload.employment_type || "freelance",
      weekday_available: payload.weekday_available !== false,
      weekend_available: !!payload.weekend_available,
      morning_available: payload.morning_available !== false,
      afternoon_available: !!payload.afternoon_available,
      evening_available: !!payload.evening_available,
      night_available: !!payload.night_available,
      preferred_hours: payload.preferred_hours || "",
      max_travel_radius_km: payload.max_travel_radius_km || 20,
      own_vehicle: !!payload.own_vehicle,
      two_wheeler: !!payload.two_wheeler,
      driving_licence: !!payload.driving_licence,
      status: "Registration Completed",
      source: "public_registration",
      verification: {
        mobile_verified: true,
        consent_received: true,
        consent_at: now,
        consent_text_version: CONSENT_VERSION,
        terms_accepted: true,
        terms_at: now,
      },
      performance: {
        reliability_score: 50,
      },
      commercials: {
        charge_home_collection: payload.expected_charge_home_collection || null,
        charge_per_km: payload.expected_charge_per_km || null,
      },
    });

    await audit("public_registration", "phlebotomist_self_registered", "phlebotomist", phleb._id.toString());

    return NextResponse.json({
      ok: true,
      status: phleb.status,
      application_id: phleb._id.toString(),
      message: "Application received. Our operations team will contact you for verification. Registration does not guarantee work."
    }, { status: 201 });
  } catch (error) {
    console.error("Public registration failed:", error);
    return NextResponse.json({ detail: "Internal server error" }, { status: 500 });
  }
}
