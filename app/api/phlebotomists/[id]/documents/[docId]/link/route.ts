import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import PhlebDocument from "@/lib/models/PhlebDocument";
import { requireOps } from "@/lib/services/auth";
import { makeDocToken } from "@/lib/services/signing";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string; docId: string }> };

export async function GET(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireOps(req);
    await dbConnect();
    const { id: pid, docId } = await ctx.params;

    const doc = await PhlebDocument.findById(docId);
    if (!doc || doc.phlebotomist_id.toString() !== pid) {
      return NextResponse.json({ detail: "Document not found" }, { status: 404 });
    }

    await audit(user.email, "document_link_issued", "phleb_document", docId, {
      phlebotomist_id: pid,
      doc_type: doc.doc_type,
    });

    const tokenInfo = makeDocToken(docId);
    return NextResponse.json(tokenInfo);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
