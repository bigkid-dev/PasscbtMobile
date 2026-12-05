import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: "Registration number and password are required" },
        { status: 400 }
      );
    }

    const emailTrimmed = email.toLowerCase().trim();

    const admin = await prisma.admin.findUnique({
      where: { email: emailTrimmed   },
    });

    if (!admin) {
      return NextResponse.json(
        { message: "admin not found," },
        { status: 404 }
      );
    }

    const match = await bcrypt.compare(password, admin.passwordHash);

    if (!match) {
      return NextResponse.json({ message: "Invalid password" }, { status: 401 });
    }

    // Optionally return admin info or token
    return NextResponse.json(
      {
        message: "Login successful",
        adminId: admin.id,
        firstName: admin.firstName,
        lastName: admin.lastName,
        email: admin.email
      },
      { status: 200 }
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
