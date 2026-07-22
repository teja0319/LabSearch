import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import AuditLog from "@/lib/models/AuditLog";
import { requireAdmin } from "@/lib/services/auth";

export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    await dbConnect();

    const url = new URL(req.url);
    const limit = Math.min(parseInt(url.searchParams.get("limit") || "200"), 1000);

    const rows = await AuditLog.find()
      .sort({ _id: -1 })
      .limit(limit)
      .lean();

    return NextResponse.json(rows.map((r) => ({
      id: r._id, user: r.user_email, action: r.action,
      entity: r.entity, entity_id: r.entity_id,
      detail: r.detail, at: r.created_at,
    })));
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
