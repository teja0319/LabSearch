import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Phlebotomist, { PHLEB_STATUSES, AVAILABILITY_STATUSES, QUALIFICATIONS, DOC_TYPES } from "@/lib/models/Phlebotomist";
import { requireAny, requireOps } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";
import { maskMobile, normalizePhone, ALLOWED_RADII_KM } from "@/lib/services/phone";
import { geocodePincode } from "@/lib/services/geocode";

function phlebToOut(p: any) {
  const mobile = p.mobile as string || "";
  const verification = p.verification as Record<string, unknown> || {};
  const performance = p.performance as Record<string, unknown> || {};
  const commercials = p.commercials as Record<string, unknown> || {};
  const fullyVerified = !!(verification.mobile_verified && verification.identity_verified &&
    verification.qualification_verified && verification.consent_received);
  return {
    ...p,
    mobile_masked: maskMobile(mobile),
    mobile: undefined, // Never expose raw mobile in list
    verified: fullyVerified,
    average_rating: performance.average_rating || null,
    reliability_score: performance.reliability_score || null,
    expected_charge: commercials.charge_home_collection || null,
  };
}

export async function GET(req: NextRequest) {
  try {
    await requireAny(req);
    await dbConnect();

    const url = new URL(req.url);
    const q = url.searchParams.get("q") || "";
    const status = url.searchParams.get("status") || "";
    const availability = url.searchParams.get("availability") || "";
    const pincode = url.searchParams.get("pincode") || "";
    const qualification = url.searchParams.get("qualification") || "";
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "100"), 500);
    const offset = parseInt(url.searchParams.get("offset") || "0");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: any = {};
    if (q) filter.full_name = { $regex: q, $options: "i" };
    if (status) filter.status = status;
    if (availability) filter.availability_status = availability;
    if (pincode) filter.pincode = pincode;
    if (qualification) filter.qualification = qualification;

    const rows = await Phlebotomist.find(filter)
      .sort({ updated_at: -1 })
      .skip(offset)
      .limit(limit)
      .lean();

    return NextResponse.json(rows.map(phlebToOut));
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await requireOps(req);
    await dbConnect();

    const body = await req.json();
    if (!body.full_name || !body.mobile || !body.pincode) {
      return NextResponse.json({ detail: "full_name, mobile, and pincode are required" }, { status: 422 });
    }

    const mobile = normalizePhone(body.mobile);
    if (!mobile) {
      return NextResponse.json({ detail: "Invalid Indian mobile number" }, { status: 422 });
    }

    const existing = await Phlebotomist.findOne({ mobile });
    if (existing) {
      return NextResponse.json({ detail: "A phlebotomist with this mobile already exists" }, { status: 409 });
    }

    const geo = await geocodePincode(body.pincode);
    const phleb = await Phlebotomist.create({
      ...body,
      mobile,
      lat: geo?.lat || null,
      lng: geo?.lng || null,
      status: "Registration Completed",
      source: "internal",
      verification: {},
      performance: {},
      commercials: {
        charge_home_collection: body.charge_home_collection || null,
        charge_per_km: body.charge_per_km || null,
      },
    });

    await audit(user.email, "phlebotomist_created", "phlebotomist", phleb._id.toString());
    return NextResponse.json(phlebToOut(phleb.toObject()), { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
