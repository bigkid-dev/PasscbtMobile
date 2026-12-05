// app/api/affiliate/me/route.ts
import { NextRequest, NextResponse } from "next/server";
import { verifyJwt } from "@/lib/auth-helpers";
import { AFFILIATE_COOKIE_NAME } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { verify } from "jsonwebtoken";

export async function GET(request: NextRequest) {
  try {
    // Get token from cookie
    const token = request.cookies.get(AFFILIATE_COOKIE_NAME)?.value;

    if (!token) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Verify token
    const payload = verifyJwt(token);
    if (!payload) {
      return NextResponse.json({ error: "Invalid token" }, { status: 401 });
    }

    // Get user from database
    const user = await prisma.affiliate.findUnique({
      where: { id: payload.sub as string },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        acctBalance: true,
        sales: true,
        couponCode: true,
        acctName: true,
        acctNo: true,
        bankName: true,
        transactions: true,

        // etc.
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
