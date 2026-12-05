import { prisma } from "@/lib/prisma";
import { dbUtils } from "@/lib/action";
import { getCurrentUserId } from "@/lib/currentUser";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const body = await req.json();
  const userId = await getCurrentUserId();
  if (!userId) {
    return NextResponse.json({ error: "user not logged in" }, { status: 401 });
  }
  try {
    await dbUtils.addUserSubject(userId, body.id);
    return NextResponse.json({ message: "successful" }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: "could not add subjects" },
      { status: 400 },
    );
  }
}
