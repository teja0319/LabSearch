import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Assignment, { ASSIGNMENT_STATUSES } from "@/lib/models/Assignment";
import Lab from "@/lib/models/Lab";
import Phlebotomist from "@/lib/models/Phlebotomist";
import { requireAny, requireOps } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";
import { haversineKm } from "@/lib/services/haversine";
import { geocodePincode } from "@/lib/services/geocode";

export async function GET(req: NextRequest) {
  try {
    await requireAny(req);
    await dbConnect();

    const url = new URL(req.url);
    const status = url.searchParams.get("status") || "";
    const phlebId = url.searchParams.get("phlebotomist_id") || "";
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "100"), 500);
    const offset = parseInt(url.searchParams.get("offset") || "0");

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const filter: any = {};
    if (status) filter.status = status;
    if (phlebId) filter.phlebotomist_id = phlebId;

    const rows = await Assignment.find(filter)
      .sort({ _id: -1 })
      .skip(offset)
      .limit(limit)
      .populate("lab_id", "name")
      .populate("phlebotomist_id", "full_name")
      .lean();

    return NextResponse.json(rows.map((a) => ({
      ...a,
      id: a._id,
      lab_name: (a.lab_id as any)?.name || null,
      phlebotomist_name: (a.phlebotomist_id as any)?.full_name || null,
    })));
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
    if (!body.pincode) {
      return NextResponse.json({ detail: "pincode is required" }, { status: 422 });
    }

    const geo = await geocodePincode(body.pincode);
    const lat = geo?.lat || null;
    const lng = geo?.lng || null;

    let distToCustomer = null;
    let distToLab = null;

    if (body.phlebotomist_id && lat != null && lng != null) {
      const p = await Phlebotomist.findById(body.phlebotomist_id);
      if (p?.lat != null && p?.lng != null) {
        distToCustomer = Math.round(haversineKm(p.lat, p.lng, lat, lng) * 100) / 100;
      }
    }
    if (body.lab_id && lat != null && lng != null) {
      const lab = await Lab.findById(body.lab_id);
      if (lab?.lat != null && lab?.lng != null) {
        distToLab = Math.round(haversineKm(lat, lng, lab.lat, lab.lng) * 100) / 100;
      }
    }

    const totalPayable = (body.collection_charge || 0) + (body.transport_charge || 0) || null;

    const assignment = await Assignment.create({
      ...body,
      lat, lng,
      distance_to_customer_km: distToCustomer,
      distance_to_lab_km: distToLab,
      total_payable: totalPayable,
      status: body.phlebotomist_id ? "Assigned" : "New Request",
      created_by: user.email,
    });

    await audit(user.email, "assignment_created", "assignment", assignment._id.toString(), {
      pincode: body.pincode, status: assignment.status,
    });

    return NextResponse.json({ ...assignment.toObject(), id: assignment._id }, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
