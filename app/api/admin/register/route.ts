import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

interface reqType {
  firstName: string;
  lastName: string;
  email: string;
  phoneNo: string;
  passkey: string;
  password: string;
}

export async function POST(req: Request) {
  const { firstName, lastName, email, phoneNo, passkey, pin } =
    await req.json();
  if (!firstName || !lastName || !email || !phoneNo || !passkey || !pin) {
    return NextResponse.json(
      { message: "All fields are required" },
      { status: 400 }
    );
  }
  const appInfo = await prisma.info.findFirst();
  const pinHash = await bcrypt.hash(pin, 10);
  if (appInfo) {
    const match = passkey === appInfo.passkey;
    if (!match) {
      return NextResponse.json(
        { message: "Invalid Passkey, Are you an Admin?" },
        { status: 400 }
      );
    }

    const emailExists = await prisma.admin.findUnique({
      where: { email },
    });
    const phoneExists = await prisma.admin.findUnique({
      where: { phoneNumber: phoneNo },
    });

    if (emailExists) {
      return NextResponse.json(
        { message: "email already used" },
        { status: 400 }
      );
    }
    if (phoneExists) {
      return NextResponse.json(
        { message: "phone number already used" },
        { status: 400 }
      );
    }

    await prisma.admin.create({
      data: {
        firstName,
        lastName,
        email,
        phoneNumber: phoneNo,
        passwordHash: pinHash,
      },
    });
    return NextResponse.json(
      { message: "Admin acct created successfully" },
      { status: 201 }
    );
  }
  return NextResponse.json(
    { message: "Contact Developer for Configuration" },
    { status: 400 }
  );
}
