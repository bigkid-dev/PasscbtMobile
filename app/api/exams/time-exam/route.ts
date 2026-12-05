import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { examId, code, all } = await req.json();
  const startTime = new Date();

  let durationMinutes: number;

  if (all) {
    durationMinutes = 120;
  } else if (code === "ENG") {
    durationMinutes = 60;
  } else {
    durationMinutes = 20;
  }

  const endTime = new Date(startTime.getTime() + durationMinutes * 60 * 1000);

  try {
    const timeDuration = await prisma.exam.findFirst({
      where: { id: examId },
    });

    await prisma.exam.update({
      where: { id: examId },
      data: {
        startTime: startTime,
        endTime: endTime,
        timeLimit: timeDuration?.timeTaken
          ? timeDuration.timeTaken
          : durationMinutes * 10,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Exam started successfully",
        data: {
          startTime,
          endTime,
          durationMinutes,
          examId,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error starting exam:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to start exam",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
