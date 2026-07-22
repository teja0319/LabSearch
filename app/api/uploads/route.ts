import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import dbConnect from "@/lib/mongodb";
import UploadJob from "@/lib/models/UploadJob";
import { requireAny, requireOps } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";
import { processUploadJob } from "@/lib/services/excel_jobs";
import { ALLOWED_RADII_KM, RadiusKm } from "@/lib/services/phone";

const UPLOAD_DIR = process.env.UPLOAD_DIR || "./data/uploads";
const OUTPUT_DIR = process.env.OUTPUT_DIR || "./data/outputs";
const MAX_UPLOAD_MB = parseInt(process.env.MAX_UPLOAD_MB || "10");

const ALLOWED_EXT = [".xlsx", ".xls", ".csv"];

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

export async function GET(req: NextRequest) {
  try {
    await requireAny(req);
    await dbConnect();

    const url = new URL(req.url);
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "30"), 200);

    const rows = await UploadJob.find()
      .sort({ _id: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json(rows.map(jobOut));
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

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const radiusRaw = formData.get("radius_km");
    const radiusKm = radiusRaw ? parseInt(String(radiusRaw)) : 20;

    if (!file) {
      return NextResponse.json({ detail: "file is required" }, { status: 422 });
    }

    if (!ALLOWED_RADII_KM.includes(radiusKm as RadiusKm)) {
      return NextResponse.json(
        { detail: `radius_km must be one of ${ALLOWED_RADII_KM.join(", ")} (maximum 100 km)` },
        { status: 422 }
      );
    }

    const ext = path.extname(file.name || "").toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) {
      return NextResponse.json(
        { detail: "Only .xlsx, .xls or .csv files are accepted" },
        { status: 422 }
      );
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    if (fileBuffer.length > MAX_UPLOAD_MB * 1024 * 1024) {
      return NextResponse.json(
        { detail: `File exceeds ${MAX_UPLOAD_MB} MB limit` },
        { status: 413 }
      );
    }

    const resolvedUploadDir = path.join(/*turbopackIgnore: true*/ process.cwd(), UPLOAD_DIR);
    const resolvedOutputDir = path.join(/*turbopackIgnore: true*/ process.cwd(), OUTPUT_DIR);
    fs.mkdirSync(resolvedUploadDir, { recursive: true });
    fs.mkdirSync(resolvedOutputDir, { recursive: true });

    const token = crypto.randomBytes(6).toString("hex");
    const storedPath = path.join(/*turbopackIgnore: true*/ resolvedUploadDir, `${token}${ext}`);
    fs.writeFileSync(storedPath, fileBuffer);

    const outputPath = path.join(/*turbopackIgnore: true*/ resolvedOutputDir, `${token}_results.xlsx`);

    const job = await UploadJob.create({
      filename: file.name,
      stored_path: storedPath,
      user_email: user.email,
      radius_km: radiusKm,
      output_path: outputPath,
    });

    await audit(user.email, "file_uploaded", "upload_job", job._id.toString(), {
      filename: file.name,
      radius_km: radiusKm,
    });

    // Run background processing in Next.js without blocking HTTP request
    processUploadJob(job._id.toString()).catch((err) => {
      console.error("Async excel processing failed for job:", job._id.toString(), err);
    });

    return NextResponse.json({
      job_id: job._id.toString(),
      status: job.status,
      radius_km: job.radius_km,
    }, { status: 202 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
