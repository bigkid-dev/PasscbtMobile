import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { examId, time } = await req.json();

  try {
    await prisma.exam.update({
      where: { id: examId },
      data: {
        timeTaken: time,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "ok",
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error starting exam:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
