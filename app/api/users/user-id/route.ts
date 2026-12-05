// app/api/auth/check/route.ts
import { NextRequest, NextResponse } from "next/server";
import { ensureAccessUser } from "@/lib/ensureAccessUSers";
import { cookieOptions } from "@/lib/auth";
import { ACCESS_TTL_SECONDS } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const { userId, refreshed, newAccess } = await ensureAccessUser();

  console.log(userId, refreshed, newAccess);
  if (!userId) {
    if (!refreshed) {
      return NextResponse.json({ error: "not logged in" }, { status: 400 });
    }

    const res = NextResponse.json(
      { message: "logged in via refresh token", refreshed },
      { status: 200 },
    );

    if (newAccess) {
      res.cookies.set("access_token", newAccess, {
        ...cookieOptions,
        maxAge: ACCESS_TTL_SECONDS,
      });
    }

    return res;
  }

  const res = NextResponse.json(
    { message: "logged in", userId },
    { status: 200 },
  );

  if (refreshed && newAccess) {
    res.cookies.set("access_token", newAccess, {
      ...cookieOptions,
      maxAge: ACCESS_TTL_SECONDS,
    });
  }

  return res;
}
