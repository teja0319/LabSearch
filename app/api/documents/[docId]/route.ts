import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import dbConnect from "@/lib/mongodb";
import PhlebDocument from "@/lib/models/PhlebDocument";
import { verifyDocToken } from "@/lib/services/signing";

type RouteContext = { params: Promise<{ docId: string }> };

export async function GET(req: NextRequest, ctx: RouteContext) {
  try {
    await dbConnect();
    const { docId } = await ctx.params;
    const url = new URL(req.url);
    const exp = parseInt(url.searchParams.get("exp") || "0");
    const sig = url.searchParams.get("sig") || "";

    if (!verifyDocToken(docId, exp, sig)) {
      return NextResponse.json({ detail: "Link expired or invalid" }, { status: 403 });
    }

    const doc = await PhlebDocument.findById(docId);
    if (!doc) {
      return NextResponse.json({ detail: "Document not found" }, { status: 404 });
    }

    const resolvedPath = path.resolve(doc.stored_path);
    if (!fs.existsSync(resolvedPath)) {
      return NextResponse.json({ detail: "Document file not found on disk" }, { status: 404 });
    }

    const fileBuffer = fs.readFileSync(resolvedPath);
    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": doc.content_type || "application/octet-stream",
        "Content-Disposition": `inline; filename="${encodeURIComponent(doc.original_filename || "document")}"`,
        "Cache-Control": "no-store, private",
      },
    });
  } catch (error) {
    console.error("Serve document failed:", error);
    return NextResponse.json({ detail: "Internal server error" }, { status: 500 });
  }
}
