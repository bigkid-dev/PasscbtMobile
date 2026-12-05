import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { Console } from "console";

export async function POST(req: Request) {
  const { schoolName, passKey, secretKey } = await req.json();
  const encodedSecret = await bcrypt.hash(secretKey, 20);
  const exist = await prisma.info.findFirst();
  if (exist) {
    return NextResponse.json({ message: "configuration exist already" }, { status: 400 });
  }

  await prisma.info.create({
    data: {
      schoolName: schoolName,
      secretKey: encodedSecret,
      passkey: passKey,
    },
  });
  return NextResponse.json({ message: "App Configured" }, { status: 201 });
}
