import { NextRequest, NextResponse } from "next/server";
import { requestOtp } from "@/lib/services/otp";
import { normalizePhone } from "@/lib/services/phone";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { mobile } = body;

    const normalized = normalizePhone(mobile);
    if (!normalized) {
      return NextResponse.json({ detail: "Enter a valid Indian mobile number" }, { status: 422 });
    }

    try {
      const info = await requestOtp(normalized);
      return NextResponse.json({
        ok: true,
        ...info,
        message: info.sent_via_sms
          ? "OTP sent"
          : "OTP generated (development mode — check server console log)",
      });
    } catch (err: any) {
      return NextResponse.json({ detail: err.message }, { status: 429 });
    }
  } catch (error) {
    return NextResponse.json({ detail: "Internal server error" }, { status: 500 });
  }
}
