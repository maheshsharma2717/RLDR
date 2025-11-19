import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";

interface JwtPayload {
  role: string;
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");

  if (!authHeader) {
    return NextResponse.json(
      { access: false, message: "No token provided" },
      { status: 401 }
    );
  }

  const token = authHeader.split(" ")[1]; // "Bearer <token>"

  const requiredRole = req.nextUrl.searchParams.get("role");
  if (!requiredRole) {
    return NextResponse.json(
      { message: "required role is missing" },
      { status: 400 }
    );
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JwtPayload;
    if (decoded.role.toLocaleLowerCase() === "admin") {
      return NextResponse.json({ access: true });
    }
    return NextResponse.json({ access: decoded.role === requiredRole });
  } catch (err) {
    return NextResponse.json(
      { access: false, message: "Invalid token" },
      { status: 401 }
    );
  }
}
