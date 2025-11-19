import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verifyToken } from "@/lib/auth";

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Allow non-API routes
  if (!pathname.startsWith("/api")) return NextResponse.next();

  // Allow auth endpoints & user creation
  if (pathname.startsWith("/api/test")) return NextResponse.next();
  if (pathname.startsWith("/api/auth")) return NextResponse.next();
  if (pathname === "/api/users" && req.method === "POST") return NextResponse.next();

  // Extract token
  const auth = req.headers.get("authorization") || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;

  if (!token) {
    return NextResponse.json(
      { error: "Unauthorized: Missing token" },
      { status: 401 }
    );
  }

  // Verify the token
  const payload = verifyToken(token);


  if (!payload) {
    return NextResponse.json(
      { error: "Unauthorized: Invalid token" },
      { status: 401 }
    );
  }

  // Attach payload to headers (base64 encoded)
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString("base64");
  const updatedHeaders = new Headers(req.headers);
  updatedHeaders.set("x-user", encodedPayload);

  // Continue with updated request
  return NextResponse.next({
    request: { headers: updatedHeaders },
  });
}

export const config = {
  matcher: ["/api/:path*"],
};
