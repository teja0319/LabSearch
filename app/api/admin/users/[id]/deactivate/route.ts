import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import { requireAdmin } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, ctx: RouteContext) {
  try {
    const admin = await requireAdmin(req);
    await dbConnect();
    const { id } = await ctx.params;

    const user = await User.findById(id);
    if (!user) return NextResponse.json({ detail: "User not found" }, { status: 404 });

    if (user._id.toString() === admin._id.toString()) {
      return NextResponse.json({ detail: "You cannot deactivate yourself" }, { status: 400 });
    }

    user.is_active = false;
    await user.save();

    await audit(admin.email, "user_deactivated", "user", id);
    return NextResponse.json({
      id: user._id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      is_active: user.is_active,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
