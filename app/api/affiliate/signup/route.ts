import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import validator from "validator";
import { signJwt, AFFILIATE_COOKIE_NAME } from "@/lib/auth-helpers";
import { getDeviceInfo } from "@/lib/fingerprint";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      email,
      password,
      firstName,
      lastName,
      phone,
      acctNo,
      bankName,
      acctName,
      couponCode,
      bankCode,
    } = body;

    // Validation
    if (!email || !validator.isEmail(email)) {
      return NextResponse.json({ message: "Invalid email" }, { status: 400 });
    }

    if (!password || password.length < 8) {
      console.log("Password must be at least 8 characters");
      return NextResponse.json(
        { message: "Password must be at least 8 characters" },
        { status: 400 },
      );
    }

    if (!firstName || !lastName) {
      console.log("First and last name are required");
      return NextResponse.json(
        { message: "First and last name are required" },
        { status: 400 },
      );
    }

    const existingUser = await prisma.affiliate.findFirst({ where: { email } });
    if (existingUser) {
      return NextResponse.json(
        { message: "Email already exists" },
        { status: 400 },
      );
    }

    const existingPhone = await prisma.affiliate.findFirst({
      where: { phoneNumber: phone },
    });
    if (existingPhone) {
      return NextResponse.json(
        { message: "Phone Number already exists" },
        { status: 400 },
      );
    }

    const existingCoupon = await prisma.affiliate.findFirst({
      where: { couponCode },
    });

    if (existingCoupon) {
      return NextResponse.json(
        { message: "COUPON CODE already exists" },
        { status: 400 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const res = await fetch(`https://api.paystack.co/subaccount`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        business_name: email,
        settlement_bank: bankCode,
        account_number: acctNo,
        percentage_charge: 18,
      }),
    });

    const data = await res.json();
    console.log(data);

    if (res.ok) {
      // Create user and device in a transaction
      const result = await prisma.$transaction(async (tx) => {
        // Create the user
        const newUser = await tx.affiliate.create({
          data: {
            email,
            firstName,
            lastName,
            phoneNumber: phone,
            password: hashedPassword,
            acctNo,
            bankName,
            acctName,
            couponCode,
            subaccountCode: data?.data?.subaccount_code!,
          },
        });

        // Get device information for this signup
        const deviceInfo = await getDeviceInfo(req);

        // Register the first device
        // await tx.device.create({
        //   data: {
        //     fingerprint: deviceInfo.fingerprint,
        //     name: deviceInfo.name,
        //     lastIp: deviceInfo.ip,
        //     lastActive: new Date(),
        //     userId: newUser.id,
        //   },
        // });

        return newUser;
      });

      // Generate JWT for auto-login
      const token = signJwt({ sub: result.id, email: result.email });

      const response = NextResponse.json(
        {
          message: "User created successfully",
          user: {
            id: result.id,
            email: result.email,
            firstName,
            lastName,
          },
        },
        { status: 201 },
      );

      // Set Cookie
      response.cookies.set({
        name: AFFILIATE_COOKIE_NAME,
        value: token,
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 7 days
      });

      return response;
    }

    return NextResponse.json(
      { message: "Cant Setup Payment Account Try Later" },
      { status: 400 },
    );
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
