import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Phlebotomist, { DOC_TYPES } from "@/lib/models/Phlebotomist";
import PhlebDocument from "@/lib/models/PhlebDocument";
import { requireOps } from "@/lib/services/auth";
import { storeDocument, DocumentValidationError } from "@/lib/services/docs_storage";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireOps(req);
    await dbConnect();
    const { id } = await ctx.params;

    const p = await Phlebotomist.findById(id);
    if (!p) return NextResponse.json({ detail: "Phlebotomist not found" }, { status: 404 });

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const docType = formData.get("doc_type") as string | null;

    if (!file || !docType) {
      return NextResponse.json({ detail: "file and doc_type are required" }, { status: 422 });
    }

    if (!DOC_TYPES.includes(docType)) {
      return NextResponse.json(
        { detail: `doc_type must be one of: ${DOC_TYPES.join(", ")}` },
        { status: 422 }
      );
    }

    const fileBuffer = Buffer.from(await file.arrayBuffer());
    let storedPath: string;
    let contentType: string;
    let size: number;

    try {
      const res = storeDocument(file.name, fileBuffer);
      storedPath = res.storedPath;
      contentType = res.contentType;
      size = res.size;
    } catch (err: any) {
      if (err instanceof DocumentValidationError) {
        return NextResponse.json({ detail: err.message }, { status: 422 });
      }
      throw err;
    }

    const doc = await PhlebDocument.create({
      phlebotomist_id: p._id,
      doc_type: docType,
      original_filename: file.name || "",
      stored_path: storedPath,
      content_type: contentType,
      size_bytes: size,
      uploaded_by: user.email,
    });

    await audit(user.email, "document_uploaded", "phlebotomist", id, { doc_type: docType });

    return NextResponse.json({ id: doc._id.toString() }, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
