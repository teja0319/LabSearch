import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Lab from "@/lib/models/Lab";
import Phlebotomist from "@/lib/models/Phlebotomist";
import Assignment from "@/lib/models/Assignment";
import CandidateLead from "@/lib/models/CandidateLead";
import SearchHistory from "@/lib/models/SearchHistory";
import LabRegistration from "@/lib/models/LabRegistration";
import { requireAny } from "@/lib/services/auth";
import { AVAILABLE_STATES } from "@/lib/models/Phlebotomist";

export async function GET(req: NextRequest) {
  try {
    await requireAny(req);
    await dbConnect();

    // Lab stats
    const totalLabs = await Lab.countDocuments();
    const verified = await Lab.countDocuments({ verified: true });
    const withPhone = await Lab.countDocuments({ phone: { $ne: "" } });
    const homeCollection = await Lab.countDocuments({ home_collection: true });

    // CRM pipeline
    const crmPipeline = await Lab.aggregate([
      { $group: { _id: "$crm.status", count: { $sum: 1 } } },
    ]);
    const statusCounts: Record<string, number> = {};
    crmPipeline.forEach((r) => { statusCounts[r._id || "New Lead"] = r.count; });

    const followupsDue = await Lab.countDocuments({
      "crm.followup_date": { $ne: null, $lte: new Date() },
    });

    // Search stats
    const pincodeSearched = await SearchHistory.distinct("pincode");
    const failedSearches = await SearchHistory.countDocuments({
      status: { $in: ["error", "invalid"] },
    });

    // Phlebotomist stats
    const phlebTotal = await Phlebotomist.countDocuments();
    const phlebStatusPipeline = await Phlebotomist.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const phlebStatusCounts: Record<string, number> = {};
    phlebStatusPipeline.forEach((r) => { phlebStatusCounts[r._id] = r.count; });

    const phlebActive = (phlebStatusCounts["Active"] || 0) + (phlebStatusCounts["Approved"] || 0);
    const phlebAvailableNow = await Phlebotomist.countDocuments({
      availability_status: { $in: AVAILABLE_STATES },
      status: { $in: ["Approved", "Active"] },
    });
    const phlebPending = ["Registration Completed", "Documents Pending", "Verification Pending", "Skill Assessment Pending"]
      .reduce((sum, s) => sum + (phlebStatusCounts[s] || 0), 0);

    // Lead stats
    const leadTotal = await CandidateLead.countDocuments();
    const leadStatusPipeline = await CandidateLead.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const leadStatusCounts: Record<string, number> = {};
    leadStatusPipeline.forEach((r) => { leadStatusCounts[r._id] = r.count; });

    // Assignment stats
    const assignmentPipeline = await Assignment.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const assignmentCounts: Record<string, number> = {};
    assignmentPipeline.forEach((r) => { assignmentCounts[r._id] = r.count; });
    const openAssignments = Object.entries(assignmentCounts)
      .filter(([k]) => !["Completed", "Cancelled"].includes(k))
      .reduce((sum, [, v]) => sum + v, 0);

    // Lab registrations
    const labRegPending = await LabRegistration.countDocuments({ status: "new" });

    // Recent data
    const recentSearches = await SearchHistory.find()
      .sort({ _id: -1 }).limit(10).lean();
    
    return NextResponse.json({
      totals: {
        pincodes_searched: pincodeSearched.length,
        labs_identified: totalLabs,
        labs_verified: verified,
        active_partners: statusCounts["Active Partner"] || 0,
        labs_contacted: ["Contacted", "Interested", "Negotiation in Progress",
          "Commercials Shared", "Agreement Pending", "Active Partner"]
          .reduce((s, k) => s + (statusCounts[k] || 0), 0),
        followups_due: followupsDue,
        failed_searches: failedSearches,
        contact_success_rate_pct: totalLabs ? Math.round(100 * withPhone / totalLabs * 10) / 10 : 0,
        home_collection_rate_pct: totalLabs ? Math.round(100 * homeCollection / totalLabs * 10) / 10 : 0,
      },
      phlebotomists: {
        total: phlebTotal,
        active: phlebActive,
        available_now: phlebAvailableNow,
        pending_verification: phlebPending,
        blacklisted: phlebStatusCounts["Blacklisted"] || 0,
        by_status: phlebStatusCounts,
      },
      candidate_leads: {
        total: leadTotal,
        by_status: leadStatusCounts,
      },
      assignments: {
        open: openAssignments,
        by_status: assignmentCounts,
      },
      lab_registrations_pending: labRegPending,
      pipeline: statusCounts,
      recent_searches: recentSearches.map((r) => ({
        pincode: r.pincode, results: r.results_count, status: r.status,
        radius_km: r.radius_used_km, type: r.search_type,
        from_cache: r.from_cache, at: r.created_at,
      })),
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
