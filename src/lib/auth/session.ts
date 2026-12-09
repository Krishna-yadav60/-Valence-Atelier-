import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "va_admin_session";

export interface AdminSessionPayload {
  sub: string;
  email: string;
  name: string;
  role: string;
}

function getFallbackDevKey(): Uint8Array {
  const g = globalThis as unknown as { __vaEphemeralAuthKey?: Uint8Array };
  if (!g.__vaEphemeralAuthKey) {
    const bytes = new Uint8Array(32);
    crypto.getRandomValues(bytes);
    g.__vaEphemeralAuthKey = bytes;
  }
  return g.__vaEphemeralAuthKey;
}

function getSecretKey(): Uint8Array {
  const configured = process.env.AUTH_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return new TextEncoder().encode(configured);
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET environment variable must be configured in production.");
  }
  return getFallbackDevKey();
}

export async function signAdminToken(payload: AdminSessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(getSecretKey());
}

export async function verifyAdminToken(token: string): Promise<AdminSessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub || !payload.email) return null;
    return {
      sub: String(payload.sub),
      email: String(payload.email),
      name: String(payload.name || "Director"),
      role: String(payload.role || "admin"),
    };
  } catch {
    return null;
  }
}

export async function getAdminSession(): Promise<AdminSessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}

export async function getAdminSessionFromRequest(
  req: NextRequest
): Promise<AdminSessionPayload | null> {
  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyAdminToken(token);
}
