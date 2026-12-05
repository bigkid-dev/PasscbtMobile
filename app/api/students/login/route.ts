import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { regNumber, pin } = await req.json();

    if (!regNumber || !pin) {
      return NextResponse.json(
        { message: "Registration number and PIN are required" },
        { status: 400 }
      );
    }

    const reg = regNumber.toLowerCase().trim();

    const student = await prisma.student.findUnique({
      where: { regNumber: reg },
    });

    if (!student) {
      return NextResponse.json(
        { message: "Student not found" },
        { status: 404 }
      );
    }

    const match = await bcrypt.compare(pin, student.pinHash);

    if (!match) {
      return NextResponse.json({ message: "Invalid PIN" }, { status: 401 });
    }

    // Optionally return student info or token
    return NextResponse.json(
      {
        message: "Login successful",
        studentId: student.id,
        regNumber: student.regNumber,
        firstName: student.firstName,
        lastName: student.lastName,
        class: student.class
      },
      { status: 200 }
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
