import fs from "fs";
import path from "path";
import crypto from "crypto";

const DOCS_DIR = process.env.DOCS_DIR || "./data/documents";
const MAX_DOC_MB = parseInt(process.env.MAX_DOC_MB || "5");

const ALLOWED: Record<string, [string, Buffer[]]> = {
  ".jpg": ["image/jpeg", [Buffer.from([0xff, 0xd8, 0xff])]],
  ".jpeg": ["image/jpeg", [Buffer.from([0xff, 0xd8, 0xff])]],
  ".png": ["image/png", [Buffer.from([0x89, 0x50, 0x4e, 0x47])]],
  ".webp": ["image/webp", [Buffer.from("RIFF")]],
  ".pdf": ["application/pdf", [Buffer.from("%PDF")]],
};

export class DocumentValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "DocumentValidationError";
  }
}

export function validateDocument(filename: string, data: Buffer): { ext: string; contentType: string } {
  const ext = path.extname(filename || "").toLowerCase();
  if (!ALLOWED[ext]) {
    throw new DocumentValidationError(
      `File type '${ext || "unknown"}' not allowed. Accepted: ${Object.keys(ALLOWED).sort().join(", ")}`
    );
  }

  if (data.length > MAX_DOC_MB * 1024 * 1024) {
    throw new DocumentValidationError(`Document exceeds ${MAX_DOC_MB} MB limit`);
  }

  if (data.length < 16) {
    throw new DocumentValidationError("File is empty or truncated");
  }

  const [contentType, magics] = ALLOWED[ext];
  const matched = magics.some((magic) => data.subarray(0, magic.length).equals(magic));

  if (!matched) {
    throw new DocumentValidationError("File content does not match its extension (possible malware or corruption)");
  }

  return { ext, contentType };
}

export function storeDocument(filename: string, data: Buffer): { storedPath: string; contentType: string; size: number } {
  const { ext, contentType } = validateDocument(filename, data);
  const resolvedDocsDir = path.resolve(DOCS_DIR);
  fs.mkdirSync(resolvedDocsDir, { recursive: true });

  const randomName = `${crypto.randomBytes(16).toString("hex")}${ext}`;
  const storedPath = path.join(resolvedDocsDir, randomName);

  fs.writeFileSync(storedPath, data);

  return { storedPath, contentType, size: data.length };
}
