import crypto from "crypto";

const SECRET_KEY = process.env.JWT_SECRET || "dev-secret-change-me";

// Derive 32-byte key from secret_key
const ENCRYPTION_KEY = crypto.createHash("sha256").update(SECRET_KEY).digest();
const IV_LENGTH = 16; // For AES, this is always 16

export function encryptValue(plain: string): string {
  if (!plain) return "";
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
  let encrypted = cipher.update(plain, "utf8", "hex");
  encrypted += cipher.final("hex");
  // Prepend IV so it can be used for decryption
  return iv.toString("hex") + ":" + encrypted;
}

export function decryptValue(encryptedValue: string): string {
  if (!encryptedValue) return "";
  try {
    const parts = encryptedValue.split(":");
    const iv = Buffer.from(parts.shift() || "", "hex");
    const encryptedText = Buffer.from(parts.join(":"), "hex");
    const decipher = crypto.createDecipheriv("aes-256-cbc", ENCRYPTION_KEY, iv);
    let decrypted = decipher.update(encryptedText);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return decrypted.toString("utf8");
  } catch (err) {
    console.error("Decryption failed:", err);
    return "";
  }
}

export function maskMobile(e164: string): string {
  if (!e164) return "";
  const tail = e164.slice(-4);
  const prefix = e164.startsWith("+") ? e164.slice(0, 3) : e164.slice(0, 2);
  const maskLen = Math.max(e164.length - prefix.length - 4, 0);
  return `${prefix}${"X".repeat(maskLen)}${tail}`;
}
