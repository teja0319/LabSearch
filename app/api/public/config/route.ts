import { NextResponse } from "next/server";
import { ALLOWED_RADII_KM } from "@/lib/services/phone";

const CONSENT_VERSION = "2026-07-v1";

export async function GET() {
  const otpDevMode = process.env.OTP_DEV_MODE !== "false";
  return NextResponse.json({
    allowed_radii_km: [...ALLOWED_RADII_KM],
    consent_version: CONSENT_VERSION,
    otp_dev_mode: otpDevMode,
  });
}
