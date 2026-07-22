import { NextRequest, NextResponse } from "next/server";
import { seedDatabase } from "@/lib/seed";

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const force = url.searchParams.get("force") === "true";
    const logs = await seedDatabase(force);
    return NextResponse.json({ ok: true, logs });
  } catch (error) {
    console.error("Seed error:", error);
    return NextResponse.json({ detail: "Seed failed", error: String(error) }, { status: 500 });
  }
}
