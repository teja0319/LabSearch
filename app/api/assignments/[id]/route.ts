import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Assignment, { ASSIGNMENT_STATUSES } from "@/lib/models/Assignment";
import Lab from "@/lib/models/Lab";
import Phlebotomist from "@/lib/models/Phlebotomist";
import { requireAny, requireOps } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";
import { haversineKm } from "@/lib/services/haversine";
import { geocodePincode } from "@/lib/services/geocode";

type RouteContext = { params: Promise<{ id: string }> };

async function getOr404(id: string) {
  const a = await Assignment.findById(id).populate("lab_id").populate("phlebotomist_id");
  if (!a) {
    throw new Error("Assignment not found");
  }
  return a;
}

function formatOut(a: any) {
  return {
    ...a.toObject(),
    id: a._id.toString(),
    lab_id: a.lab_id?._id?.toString() || null,
    lab_name: a.lab_id?.name || null,
    phlebotomist_id: a.phlebotomist_id?._id?.toString() || null,
    phlebotomist_name: a.phlebotomist_id?.full_name || null,
  };
}

export async function GET(req: NextRequest, ctx: RouteContext) {
  try {
    await requireAny(req);
    await dbConnect();
    const { id } = await ctx.params;

    const a = await getOr404(id);
    return NextResponse.json(formatOut(a));
  } catch (error: any) {
    return NextResponse.json({ detail: error.message || "Internal server error" }, { status: 404 });
  }
}

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireOps(req);
    await dbConnect();
    const { id } = await ctx.params;

    const a = await Assignment.findById(id);
    if (!a) return NextResponse.json({ detail: "Assignment not found" }, { status: 404 });

    const body = await req.json();
    if (body.status && !ASSIGNMENT_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { detail: `Status must be one of: ${ASSIGNMENT_STATUSES.join(", ")}` },
        { status: 422 }
      );
    }

    const oldStatus = a.status;
    const allowedFields = [
      "status", "lab_id", "phlebotomist_id", "requested_date", "requested_slot",
      "collection_status", "submission_status", "collection_charge", "transport_charge",
      "total_payable", "notes"
    ];

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        (a as any)[field] = body[field];
      }
    }

    // Recompute distances if relevant fields changed
    if (body.phlebotomist_id || body.lab_id || body.status) {
      if (a.lat == null || a.lng == null) {
        const geo = await geocodePincode(a.pincode);
        if (geo) {
          a.lat = geo.lat;
          a.lng = geo.lng;
        }
      }

      if (a.phlebotomist_id && a.lat != null && a.lng != null) {
        const p = await Phlebotomist.findById(a.phlebotomist_id);
        if (p?.lat != null && p?.lng != null) {
          a.distance_to_customer_km = Math.round(haversineKm(p.lat, p.lng, a.lat, a.lng) * 100) / 100;
        }
      }
      if (a.lab_id && a.lat != null && a.lng != null) {
        const lab = await Lab.findById(a.lab_id);
        if (lab?.lat != null && lab?.lng != null) {
          a.distance_to_lab_km = Math.round(haversineKm(a.lat, a.lng, lab.lat, lab.lng) * 100) / 100;
        }
      }
    }

    // Recompute total payable
    if (a.collection_charge != null || a.transport_charge != null) {
      a.total_payable = Math.round(((a.collection_charge || 0) + (a.transport_charge || 0)) * 100) / 100;
    }

    // Update phlebotomist performance stats on status transition
    if (body.status && body.status !== oldStatus && a.phlebotomist_id) {
      const p = await Phlebotomist.findById(a.phlebotomist_id);
      if (p) {
        if (!p.performance) p.performance = {
          total_assignments: 0, completed_assignments: 0, cancelled_assignments: 0,
          rejected_assignments: 0, late_arrivals: 0, successful_collections: 0,
          failed_collections: 0, patient_complaints: 0, lab_complaints: 0,
          average_rating: null, reliability_score: 50, last_assignment_at: null, updated_at: new Date()
        };

        const perf = p.performance;
        const newStatus = body.status;

        if (newStatus === "Assigned") {
          perf.total_assignments += 1;
          perf.last_assignment_at = new Date();
        } else if (newStatus === "Completed") {
          perf.completed_assignments += 1;
          perf.successful_collections += a.samples_count || 1;
          perf.reliability_score = Math.min(100, (perf.reliability_score || 50) + 2);
        } else if (newStatus === "Cancelled") {
          perf.cancelled_assignments += 1;
        } else if (newStatus === "Rejected") {
          perf.rejected_assignments += 1;
          perf.reliability_score = Math.max(0, (perf.reliability_score || 50) - 3);
        } else if (newStatus === "Failed Collection") {
          perf.failed_collections += 1;
          perf.reliability_score = Math.max(0, (perf.reliability_score || 50) - 5);
        }
        p.markModified("performance");
        await p.save();
      }
    }

    await a.save();
    await audit(user.email, "assignment_updated", "assignment", id, body);
    return NextResponse.json(formatOut(a));
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
