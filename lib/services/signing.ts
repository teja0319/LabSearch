import crypto from "crypto";

const SECRET_KEY = process.env.JWT_SECRET || "dev-secret-change-me";
const TTL_MINUTES = parseInt(process.env.DOC_URL_TTL_MINUTES || "15");

function generateSignature(docId: string, exp: number): string {
  const key = Buffer.from(SECRET_KEY);
  const msg = `doc:${docId}:${exp}`;
  return crypto.createHmac("sha256", key).update(msg).digest("hex");
}

export function makeDocToken(docId: string): { exp: number; sig: string; url: string } {
  const exp = Math.floor(Date.now() / 1000) + TTL_MINUTES * 60;
  const sig = generateSignature(docId, exp);
  return {
    exp,
    sig,
    url: `/api/documents/${docId}?exp=${exp}&sig=${sig}`,
  };
}

export function verifyDocToken(docId: string, exp: number, sig: string): boolean {
  if (exp < Math.floor(Date.now() / 1000)) {
    return false;
  }
  const expected = generateSignature(docId, exp);
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
}
