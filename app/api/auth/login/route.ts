import { NextRequest, NextResponse } from "next/server";
import dbConnect from "@/lib/mongodb";
import User from "@/lib/models/User";
import { verifyPassword, createAccessToken } from "@/lib/services/auth";
import { audit } from "@/lib/services/audit";

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const body = await req.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ detail: "Email and password are required" }, { status: 400 });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user || !user.is_active || !verifyPassword(password, user.hashed_password)) {
      return NextResponse.json({ detail: "Incorrect email or password" }, { status: 401 });
    }

    const token = createAccessToken(user.email, user.role);
    await audit(user.email, "login");

    return NextResponse.json({
      access_token: token,
      token_type: "bearer",
      role: user.role,
      email: user.email,
    });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ detail: "Internal server error" }, { status: 500 });
  }
}
