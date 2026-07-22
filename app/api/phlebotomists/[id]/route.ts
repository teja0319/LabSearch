import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Phlebotomist from "@/lib/models/Phlebotomist";
import { requireAny, requireOps } from "@/lib/services/auth";
import { maskMobile } from "@/lib/services/phone";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: RouteContext) {
  try {
    await requireAny(req);
    await dbConnect();
    const { id } = await ctx.params;
    const p = await Phlebotomist.findById(id).lean();
    if (!p) return NextResponse.json({ detail: "Phlebotomist not found" }, { status: 404 });

    const v = p.verification || {};
    const perf = p.performance || {};
    const c = p.commercials || {};
    const fullyVerified = !!(v.mobile_verified && v.identity_verified && v.qualification_verified && v.consent_received);

    return NextResponse.json({
      profile: { ...p, mobile_masked: maskMobile(p.mobile), mobile: undefined, verified: fullyVerified },
      professional: {
        occupation: p.occupation, qualification: p.qualification,
        institution: p.institution, year_of_completion: p.year_of_completion,
        student_status: p.student_status, phlebotomy_certified: p.phlebotomy_certified,
        total_experience_years: p.total_experience_years,
        blood_collection_experience_years: p.blood_collection_experience_years,
        paediatric_experience: p.paediatric_experience, geriatric_experience: p.geriatric_experience,
        difficult_vein_experience: p.difficult_vein_experience,
        home_collection_experience: p.home_collection_experience,
        corporate_camp_experience: p.corporate_camp_experience,
        hospital_experience: p.hospital_experience, lab_experience: p.lab_experience,
        successful_collections: p.successful_collections,
        current_employer: p.current_employer, languages: p.languages,
      },
      availability: {
        status: p.availability_status, updated_at: p.availability_updated_at,
        expires_at: p.availability_expires_at, last_active_at: p.last_active_at,
        employment_type: p.employment_type,
        weekday: p.weekday_available, weekend: p.weekend_available,
        morning: p.morning_available, afternoon: p.afternoon_available,
        evening: p.evening_available, night: p.night_available,
        preferred_hours: p.preferred_hours, max_travel_radius_km: p.max_travel_radius_km,
        willing_bike_travel: p.willing_bike_travel,
        own_vehicle: p.own_vehicle, two_wheeler: p.two_wheeler,
        driving_licence: p.driving_licence,
        can_carry_samples: p.can_carry_samples, can_submit_samples: p.can_submit_samples,
        can_collect_payment: p.can_collect_payment,
        one_time_ok: p.one_time_ok, recurring_ok: p.recurring_ok,
        camps_ok: p.camps_ok, emergency_ok: p.emergency_ok,
      },
      commercials: {
        charge_home_collection: c.charge_home_collection || null,
        charge_per_km: c.charge_per_km || null,
        min_daily_guarantee: c.min_daily_guarantee || null,
        camp_day_rate: c.camp_day_rate || null,
        half_day_rate: c.half_day_rate || null,
        full_day_rate: c.full_day_rate || null,
        transport_charge: c.transport_charge || null,
        negotiated_rate: c.negotiated_rate || null,
        payment_preference: c.payment_preference || "",
        bank_details_on_file: !!c.bank_details_enc,
        upi_on_file: !!c.upi_id_enc,
      },
      verification: v,
      performance: perf,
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
    const p = await Phlebotomist.findById(id);
    if (!p) return NextResponse.json({ detail: "Phlebotomist not found" }, { status: 404 });

    const body = await req.json();
    const topLevelFields = [
      "full_name", "whatsapp", "email", "address", "city", "district", "state", "pincode",
      "occupation", "qualification", "institution", "year_of_completion", "student_status",
      "phlebotomy_certified", "total_experience_years", "blood_collection_experience_years",
      "paediatric_experience", "geriatric_experience", "difficult_vein_experience",
      "home_collection_experience", "corporate_camp_experience", "hospital_experience",
      "lab_experience", "successful_collections", "current_employer", "languages",
      "employment_type", "weekday_available", "weekend_available",
      "morning_available", "afternoon_available", "evening_available", "night_available",
      "preferred_hours", "max_travel_radius_km", "willing_bike_travel",
      "own_vehicle", "two_wheeler", "driving_licence", "can_carry_samples",
      "can_submit_samples", "can_collect_payment", "one_time_ok", "recurring_ok",
      "camps_ok", "emergency_ok", "status", "internal_remarks", "do_not_contact",
    ];

    for (const field of topLevelFields) {
      if (body[field] !== undefined) {
        (p as any)[field] = body[field];
      }
    }

    await p.save();
    await audit(user.email, "phlebotomist_updated", "phlebotomist", id, body);
    return NextResponse.json({ ok: true });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
