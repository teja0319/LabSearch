import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import Lab from "@/lib/models/Lab";
import { requireOps } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(req: NextRequest, ctx: RouteContext) {
  try {
    const user = await requireOps(req);
    await dbConnect();
    const { id } = await ctx.params;
    const lab = await Lab.findById(id);
    if (!lab) return NextResponse.json({ detail: "Lab not found" }, { status: 404 });

    const body = await req.json();
    if (!body.note || !body.note.trim()) {
      return NextResponse.json({ detail: "Note text is required" }, { status: 422 });
    }

    lab.notes.push({
      author: user.email,
      note: body.note.trim(),
      created_at: new Date(),
    });
    await lab.save();

    await audit(user.email, "note_added", "lab", id);
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
