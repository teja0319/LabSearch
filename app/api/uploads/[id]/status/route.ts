import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import UploadJob from "@/lib/models/UploadJob";
import { requireAny } from "@/lib/services/auth";

type RouteContext = { params: Promise<{ id: string }> };

function jobOut(j: any) {
  const total = j.total_rows || 0;
  const processed = j.processed_rows || 0;
  const pct = total ? Math.floor((100 * processed) / total) : 0;
  return {
    job_id: j._id.toString(),
    filename: j.filename,
    status: j.status,
    radius_km: j.radius_km,
    used_radius_column: j.used_radius_column,
    total_rows: j.total_rows,
    processed_rows: j.processed_rows,
    failed_rows: j.failed_rows,
    progress_pct: j.status === "done" ? 100 : pct,
    error: j.error,
    created_at: j.created_at,
    finished_at: j.finished_at,
    user: j.user_email,
  };
}

export async function GET(req: NextRequest, ctx: RouteContext) {
  try {
    await requireAny(req);
    await dbConnect();
    const { id } = await ctx.params;

    const job = await UploadJob.findById(id).lean();
    if (!job) return NextResponse.json({ detail: "Job not found" }, { status: 404 });

    return NextResponse.json(jobOut(job));
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
