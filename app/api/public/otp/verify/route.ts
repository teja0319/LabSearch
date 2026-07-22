import { NextRequest, NextResponse } from "next/server";
import { verifyOtp, makeRegistrationToken } from "@/lib/services/otp";
import { normalizePhone } from "@/lib/services/phone";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mobile, code } = body;

    const normalized = normalizePhone(mobile);
    if (!normalized) {
      return NextResponse.json({ detail: "Enter a valid Indian mobile number" }, { status: 422 });
    }

    if (!code || code.trim().length < 4) {
      return NextResponse.json({ detail: "Invalid verification code" }, { status: 422 });
    }

    const ok = await verifyOtp(normalized, code);
    if (!ok) {
      return NextResponse.json({ detail: "Invalid or expired code" }, { status: 422 });
    }

    return NextResponse.json({
      ok: true,
      registration_token: makeRegistrationToken(normalized),
    });
  } catch (error) {
    return NextResponse.json({ detail: "Internal server error" }, { status: 500 });
  }
}
