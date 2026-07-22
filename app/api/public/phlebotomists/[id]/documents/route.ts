import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Phlebotomist, { DOC_TYPES } from "@/lib/models/Phlebotomist";
import PhlebDocument from "@/lib/models/PhlebDocument";
import { verifyRegistrationToken } from "@/lib/services/otp";
import { storeDocument, DocumentValidationError } from "@/lib/services/docs_storage";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: RouteContext) {
  try {
    await dbConnect();
    const { id } = await ctx.params;

    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const docType = formData.get("doc_type") as string | null;
    const registrationToken = formData.get("registration_token") as string | null;

    if (!file || !docType || !registrationToken) {
      return NextResponse.json(
        { detail: "file, doc_type, and registration_token are required" },
        { status: 422 }
      );
    }

    const p = await Phlebotomist.findById(id);
    if (!p) return NextResponse.json({ detail: "Application not found" }, { status: 404 });

    if (!verifyRegistrationToken(registrationToken, p.mobile)) {
      return NextResponse.json({ detail: "Not authorised for this application" }, { status: 403 });
    }

    if (!DOC_TYPES.includes(docType) || docType === "cancelled_cheque") {
      return NextResponse.json({ detail: "This document type is not accepted here" }, { status: 422 });
    }

    const currentDocsCount = await PhlebDocument.countDocuments({ phlebotomist_id: p._id });
    if (currentDocsCount >= 10) {
      return NextResponse.json({ detail: "Maximum 10 documents per application" }, { status: 422 });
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
      uploaded_by: "public_registration",
    });

    if (p.status === "Registration Completed") {
      p.status = "Verification Pending";
      await p.save();
    }

    await audit("public_registration", "document_uploaded_by_candidate", "phlebotomist", id, { doc_type: docType });

    return NextResponse.json({ ok: true, document_id: doc._id.toString() }, { status: 201 });
  } catch (error) {
    console.error("Public document upload failed:", error);
    return NextResponse.json({ detail: "Internal server error" }, { status: 500 });
  }
}
