import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { cookieOptions } from "@/lib/auth";

export async function GET(req: Request) {
  const refreshToken = req.headers.get("cookie")?.match(/refresh_token=([^;]+)/)?.[1];

  // If you implement session_id, delete by session_id instead (better).
  // For now, just clear cookies.
  const res = NextResponse.json({ message: "Logged out" },{status: 200});

  res.cookies.set("access_token", "", { ...cookieOptions, maxAge: 0 });
  res.cookies.set("refresh_token", "", { ...cookieOptions, maxAge: 0 });

  return res;
}
