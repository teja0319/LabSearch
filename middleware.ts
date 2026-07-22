import { NextRequest, NextResponse } from "next/server";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret-change-me";

function decodeJwt(token: string): { sub: string; role: string } | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const decoded = JSON.parse(jsonPayload);
    if (decoded.exp && Date.now() >= decoded.exp * 1000) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

const PUBLIC_PATHS = [
  "/login",
  "/",
  "/about",
  "/faq",
  "/contact",
  "/privacy",
  "/terms",
  "/consent-policy",
  "/join-phlebotomist",
  "/register-lab",
];

const PUBLIC_API_PREFIXES = [
  "/api/auth/login",
  "/api/public/",
  "/api/seed",
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Static files and internal Next.js requests bypass
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/static") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Handle public pages
  if (PUBLIC_PATHS.includes(pathname)) {
    return NextResponse.next();
  }

  // Handle API routes
  if (pathname.startsWith("/api/")) {
    const isPublicApi = PUBLIC_API_PREFIXES.some((prefix) => pathname.startsWith(prefix));
    if (isPublicApi) {
      return NextResponse.next();
    }

    // Authenticate API request
    const authHeader = req.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return NextResponse.json({ detail: "Authentication required" }, { status: 401 });
    }
    const token = authHeader.slice(7);
    const payload = decodeJwt(token);
    if (!payload) {
      return NextResponse.json({ detail: "Invalid or expired token" }, { status: 401 });
    }

    return NextResponse.next();
  }

  // Handle protected page views (e.g. /dashboard)
  if (pathname.startsWith("/dashboard")) {
    // Check for token in cookies (dashboard frontend will save token in cookie for navigation safety)
    const token = req.cookies.get("token")?.value;
    if (!token || !decodeJwt(token)) {
      const loginUrl = new URL("/login", req.url);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
