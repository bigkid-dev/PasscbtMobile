// app/api/witty-auth/check/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  verifyAccessToken,
  signAccessToken,
  hashRefreshToken,
  cookieOptions,
  ACCESS_TTL_SECONDS,
} from "@/lib/auth";
import { verifyJwt } from "@/lib/auth-helpers";

export async function GET(req: NextRequest) {
  const access = req.cookies.get("auth_token")?.value;
  const refresh = req.cookies.get("refresh_token")?.value;
  console.log("access_token", access);

  // Case 1: Has valid access token
  if (access) {
    try {
      const payload = verifyJwt(access);
      return NextResponse.json({
        authenticated: true,
        userId: payload?.sub,
        refreshed: false,
      });
    } catch {
      // Access token invalid, will check refresh token
    }
  }

  // Case 2: Needs refresh
  if (refresh) {
    try {
      const refreshHash = await hashRefreshToken(refresh);
      const session = await prisma.session.findFirst({
        where: {
          refreshHash,
          expiresAt: { gt: new Date() },
        },
        select: { userId: true },
      });

      if (session?.userId) {
        const newAccess = signAccessToken(session.userId);

        const response = NextResponse.json({
          authenticated: true,
          userId: session.userId,
          refreshed: true,
        });

        response.cookies.set("access_token", newAccess, {
          ...cookieOptions,
          maxAge: ACCESS_TTL_SECONDS,
        });

        return response;
      }
    } catch (error) {
      console.error("Refresh token check failed:", error);
    }
  }

  // Case 3: Not authenticated
  return NextResponse.json(
    { authenticated: false, error: "Not authenticated" },
    { status: 401 },
  );
}
