import { NextRequest, NextResponse } from "next/server";
import { verifyJwt } from "./auth-helpers";

export interface MobileAuthPayload {
  sub: string;
  email?: string;
}

export function getMobileUser(req: NextRequest): MobileAuthPayload | null {
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : req.cookies.get("auth_token")?.value;

  if (!token) return null;

  const payload = verifyJwt(token);
  if (!payload || typeof payload !== "object" || !("sub" in payload)) return null;

  return payload as MobileAuthPayload;
}

export function requireMobileAuth(req: NextRequest): {
  user: MobileAuthPayload | null;
  error: NextResponse | null;
} {
  const user = getMobileUser(req);
  if (!user) {
    return {
      user: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { user, error: null };
}
