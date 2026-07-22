import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import AuditLog from "@/lib/models/AuditLog";
import { requireAdmin } from "@/lib/services/auth";
import { hashPassword } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";

export async function GET(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    await dbConnect();
    const users = await User.find().sort({ _id: 1 }).select("-hashed_password").lean();
    return NextResponse.json(users);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin(req);
    await dbConnect();

    const body = await req.json();
    const { email, password, full_name = "", role = "viewer" } = body;

    if (!email || !password) {
      return NextResponse.json({ detail: "email and password are required" }, { status: 422 });
    }
    if (password.length < 8) {
      return NextResponse.json({ detail: "Password must be at least 8 characters" }, { status: 422 });
    }
    if (!["admin", "ops", "viewer"].includes(role)) {
      return NextResponse.json({ detail: "Role must be admin, ops, or viewer" }, { status: 422 });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return NextResponse.json({ detail: "Email already exists" }, { status: 409 });
    }

    const user = await User.create({
      email: normalizedEmail,
      full_name,
      role,
      hashed_password: hashPassword(password),
    });

    await audit(admin.email, "user_created", "user", user._id.toString(), { role });
    return NextResponse.json({
      id: user._id, email: user.email, full_name: user.full_name,
      role: user.role, is_active: user.is_active,
    }, { status: 201 });
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Internal server error";
    const status = msg === "Unauthorized" ? 401 : msg.startsWith("Requires role") ? 403 : 500;
    return NextResponse.json({ detail: msg }, { status });
  }
}
