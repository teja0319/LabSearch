import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import dbConnect from "@/lib/mongodb";
import UploadJob from "@/lib/models/UploadJob";
import { requireAny } from "@/lib/services/auth";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, ctx: RouteContext) {
  try {
    await requireAny(req);
    await dbConnect();
    const { id } = await ctx.params;

    const job = await UploadJob.findById(id).lean();
    if (!job) return NextResponse.json({ detail: "Job not found" }, { status: 404 });

    if (job.status !== "done") {
      return NextResponse.json(
        { detail: `File not ready (status: ${job.status})` },
        { status: 409 }
      );
    }

    const resolvedPath = path.resolve(job.output_path);
    if (!fs.existsSync(resolvedPath)) {
      return NextResponse.json({ detail: "Output file not found on disk" }, { status: 404 });
    }

    const fileBuffer = fs.readFileSync(resolvedPath);
    const baseName = path.basename(job.filename, path.extname(job.filename));

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${baseName}_with_results.xlsx"`,
        "Cache-Control": "no-store, private",
      },
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
