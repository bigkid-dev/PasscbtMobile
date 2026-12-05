import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import validator from "validator";
import { signJwt, AUTH_COOKIE_NAME } from "@/lib/auth-helpers";
import { getDeviceInfo } from "@/lib/fingerprint";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password, firstName, lastName, phone, plan, period } = body;

    const baseUrl =
      process.env.NEXTAUTH_URL ||
      (process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : "https://www.passcbt.com");

    // Validation
    if (!email || !validator.isEmail(email)) {
      return NextResponse.json({ message: "Invalid email" }, { status: 400 });
    }

    if (!password || password.length < 8) {
      return NextResponse.json(
        { message: "Password must be at least 8 characters" },
        { status: 400 },
      );
    }

    if (!firstName || !lastName) {
      return NextResponse.json(
        { message: "First and last name are required" },
        { status: 400 },
      );
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return NextResponse.json(
        { message: "User already exists" },
        { status: 400 },
      );
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Create user and device in a transaction
    const result = await prisma.$transaction(async (tx) => {
      // Create the user
      const newUser = await tx.user.create({
        data: {
          email,
          firstName,
          lastName,
          phoneNumber: phone,
          password: hashedPassword,
          plan,
          period,
        },
      });

      // Get device information for this signup
      const deviceInfo = await getDeviceInfo(req);

      // Register the first device
      await tx.device.create({
        data: {
          fingerprint: deviceInfo.fingerprint,
          name: deviceInfo.name,
          lastIp: deviceInfo.ip,
          lastActive: new Date(),
          userId: newUser.id,
        },
      });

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
      name: AUTH_COOKIE_NAME,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    await fetch(`${baseUrl}/api/email/signup`, {
      method: "POST",
      body: JSON.stringify({ firstName, email }),
      credentials: "include",
    });

    return response;
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
