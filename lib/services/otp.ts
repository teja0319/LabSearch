import crypto from "crypto";
import dbConnect from "@/lib/mongodb";
import OtpCode from "@/lib/models/OtpCode";

const SECRET_KEY = process.env.JWT_SECRET || "dev-secret-change-me";

function hashCode(code: string): string {
  return crypto.createHmac("sha256", SECRET_KEY).update(code).digest("hex");
}

async function sendSms(mobile: string, body: string): Promise<boolean> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const fromNum = process.env.TWILIO_FROM_NUMBER;

  if (!sid || !token || !fromNum) return false;

  try {
    const auth = Buffer.from(`${sid}:${token}`).toString("base64");
    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: "POST",
      body: new URLSearchParams({ To: mobile, From: fromNum, Body: body }),
      headers: {
        Authorization: `Basic ${auth}`,
        "Content-Type": "application/x-www-form-urlencoded"
      }
    });

    if (res.status === 200 || res.status === 201) return true;
    const errText = await res.text();
    console.error("Twilio send failed:", res.status, errText.slice(0, 300));
  } catch (err) {
    console.error("Twilio send error:", err);
  }
  return false;
}

export async function requestOtp(mobile: string): Promise<{ sent_via_sms: boolean; ttl_minutes: number }> {
  await dbConnect();
  const maxPerHour = parseInt(process.env.OTP_MAX_PER_HOUR || "3");
  const ttlMinutes = parseInt(process.env.OTP_TTL_MINUTES || "10");
  const devMode = process.env.OTP_DEV_MODE !== "false";

  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recentCount = await OtpCode.countDocuments({
    mobile,
    created_at: { $gte: hourAgo }
  });

  if (recentCount >= maxPerHour) {
    throw new Error("Too many OTP requests for this number. Try again later.");
  }

  // Generate 6-digit random code (100000 - 999999)
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = new Date(Date.now() + ttlMinutes * 60 * 1000);

  await OtpCode.create({
    mobile,
    code_hash: hashCode(code),
    expires_at: expiresAt
  });

  let sent = false;
  if (!devMode) {
    sent = await sendSms(mobile, `Your verification code is ${code}. Valid for ${ttlMinutes} minutes.`);
  }

  if (!sent) {
    // In dev mode or fallback: log only, don't return code in API response!
    console.warn(`[DEV MODE] OTP for ${mobile}: ${code}`);
  }

  return { sent_via_sms: sent, ttl_minutes: ttlMinutes };
}

export async function verifyOtp(mobile: string, code: string): Promise<boolean> {
  await dbConnect();
  const row = await OtpCode.findOne({
    mobile,
    verified: false,
    expires_at: { $gte: new Date() }
  }).sort({ _id: -1 });

  if (!row) return false;
  if (row.attempts >= 5) return false;

  row.attempts += 1;
  const hash = hashCode(code.trim());
  
  // Safe comparison
  const ok = crypto.timingSafeEqual(Buffer.from(row.code_hash), Buffer.from(hash));
  if (ok) {
    row.verified = true;
  }
  await row.save();
  return ok;
}

export function makeRegistrationToken(mobile: string): string {
  const exp = Math.floor(Date.now() / 1000) + 30 * 60; // 30 minutes validity
  const message = `reg:${mobile}:${exp}`;
  const sig = crypto.createHmac("sha256", SECRET_KEY).update(message).digest("hex");
  return `${mobile}|${exp}|${sig}`;
}

export function verifyRegistrationToken(token: string, mobile: string): boolean {
  try {
    const [t_mobile, exp_s, sig] = token.split("|");
    const exp = parseInt(exp_s);
    if (t_mobile !== mobile || exp < Math.floor(Date.now() / 1000)) return false;

    const message = `reg:${mobile}:${exp}`;
    const expected = crypto.createHmac("sha256", SECRET_KEY).update(message).digest("hex");
    return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
  } catch {
    return false;
  }
}
