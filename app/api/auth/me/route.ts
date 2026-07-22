import { NextRequest, NextResponse } from "next/server";
import { requireAny } from "@/lib/services/auth";

export async function GET(req: NextRequest) {
  try {
    const user = await requireAny(req);
    return NextResponse.json({
      id: user._id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      is_active: user.is_active,
    });
  } catch {
    return NextResponse.json({ detail: "Invalid or expired token" }, { status: 401 });
  }
}
