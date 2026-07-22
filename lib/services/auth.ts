import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextRequest } from "next/server";
import dbConnect from "@/lib/mongodb";
import User, { IUser } from "@/lib/models/User";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";
const TOKEN_EXPIRY = "12h";

export function hashPassword(plain: string): string {
  return bcrypt.hashSync(plain, 10);
}

export function verifyPassword(plain: string, hashed: string): boolean {
  return bcrypt.compareSync(plain, hashed);
}

export function createAccessToken(email: string, role: string): string {
  return jwt.sign({ sub: email, role }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

export function verifyToken(token: string): { sub: string; role: string } | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { sub: string; role: string };
    return payload;
  } catch {
    return null;
  }
}

export function getTokenFromRequest(req: NextRequest): string | null {
  const authHeader = req.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) {
    return authHeader.slice(7);
  }
  return null;
}

export async function getCurrentUser(req: NextRequest): Promise<IUser | null> {
  const token = getTokenFromRequest(req);
  if (!token) return null;

  const payload = verifyToken(token);
  if (!payload?.sub) return null;

  await dbConnect();
  const user = await User.findOne({ email: payload.sub, is_active: true });
  return user;
}

export async function requireAuth(req: NextRequest): Promise<IUser> {
  const user = await getCurrentUser(req);
  if (!user) {
    throw new Error("Unauthorized");
  }
  return user;
}

export async function requireRoles(req: NextRequest, ...roles: string[]): Promise<IUser> {
  const user = await requireAuth(req);
  if (!roles.includes(user.role)) {
    throw new Error(`Requires role: ${roles.join(", ")}`);
  }
  return user;
}

export async function requireAdmin(req: NextRequest): Promise<IUser> {
  return requireRoles(req, "admin");
}

export async function requireOps(req: NextRequest): Promise<IUser> {
  return requireRoles(req, "admin", "ops");
}

export async function requireAny(req: NextRequest): Promise<IUser> {
  return requireRoles(req, "admin", "ops", "viewer");
}
