import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { generateRegNumber } from "@/utils/helpers";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { firstName, lastName, studentClass, pin } = body;

    if (!firstName || !lastName || !studentClass || !pin) {
      return NextResponse.json(
        { message: "Missing fields" },
        { status: 400 }
      );
    }

    if (!/^\d{4}$/.test(pin)) {
      return NextResponse.json(
        { message: "PIN must be 4 digits" },
        { status: 400 }
      );
    }

    const pinHash = await bcrypt.hash(pin, 10);

    // Keep generating until we get a unique one
    let regNumber = generateRegNumber();

    let exists = await prisma.student.findUnique({
      where: { regNumber }
    });

    while (exists) {
      regNumber = generateRegNumber();
      exists = await prisma.student.findUnique({
        where: { regNumber }
      });
    }

    const student = await prisma.student.create({
      data: {
        regNumber,
        firstName,
        lastName,
        class: studentClass,
        pinHash,
      },
    });

    return NextResponse.json(
      { message: "Student registered", regNumber, studentId: student.id },
      { status: 201 }
    );
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
