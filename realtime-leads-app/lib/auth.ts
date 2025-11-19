import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { jwtVerify } from "jose";

const JWT_SECRET_RAW = process.env.JWT_SECRET || "change-me";
const JWT_SECRET = new TextEncoder().encode(JWT_SECRET_RAW);

export function signToken(payload: Record<string, unknown>, opts?: jwt.SignOptions) {
  return jwt.sign(payload as jwt.JwtPayload, JWT_SECRET_RAW, { expiresIn: "8h", ...(opts || {}) });
}

// Edge-compatible verify using 'jose'
export async function verifyToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as Record<string, unknown>;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string) {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(plain: string, hash: string) {
  return bcrypt.compare(plain, hash);
}