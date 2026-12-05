import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  signAccessToken,
  newRefreshToken,
  hashRefreshToken,
  ACCESS_TTL_SECONDS,
  REFRESH_TTL_SECONDS,
  cookieOptions,
} from "@/lib/auth";

export async function POST(req: NextRequest) {
  const refresh = req.cookies.get("refresh_token")?.value;
  if (!refresh) {
    return NextResponse.json({ error: "No refresh token" }, { status: 401 });
  }
  return NextResponse.json({ message: "ok" }, { status: 200 });
  // const refreshHash = await hashRefreshToken(refresh);

  // const session = await prisma.session.findFirst({
  //   where: {
  //     refreshHash,
  //     expiresAt: { gt: new Date() },
  //   },
  //   select: { id: true, userId: true }, // Add id to select
  // });

  // if (!session?.userId || !session?.id) {
  //   console.log("Invalid refresh token");
  //   return NextResponse.json(
  //     { error: "Invalid refresh token" },
  //     { status: 401 },
  //   );
  // }

  // const newAccess = signAccessToken(session.userId);
  // const newRefresh = newRefreshToken();
  // const newRefreshHash = await hashRefreshToken(newRefresh);

  // const expiresAt = new Date(Date.now() + REFRESH_TTL_SECONDS * 1000);

  // await prisma.session.update({
  //   where: { id: session.id },
  //   data: {
  //     refreshHash: newRefreshHash,
  //     expiresAt,
  //   },
  // });

  // const res = NextResponse.json({ message: "Tokens refreshed" });

  // res.cookies.set("access_token", newAccess, {
  //   ...cookieOptions,
  //   maxAge: ACCESS_TTL_SECONDS,
  // });

  // res.cookies.set("refresh_token", newRefresh, {
  //   ...cookieOptions,
  //   maxAge: REFRESH_TTL_SECONDS,
  // });

  // return res;
}
