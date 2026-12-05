import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { coupon } = body;

    console.log(coupon)

    if (!coupon) {
      return NextResponse.json(
        { message: "No coupon code received" },
        { status: 400 },
      );
    }

    const userCoupon = await prisma.affiliate.findFirst({
      where: { couponCode: coupon },
    });

    if (!userCoupon || userCoupon.couponExpired) {
      return NextResponse.json({ message: "Invalid Coupon" }, { status: 401 });
    }

    return NextResponse.json(
      { message: "success" },
      { status: 200 },
    );

  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ message: "Network error" }, { status: 500 });
  }
}
