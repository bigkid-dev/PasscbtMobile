import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { examId, score, answers } = await req.json();
  console.log( Number(score), " Number(score)")
  try {
    await prisma.exam.update({
      where: { id: examId },
      data: {
        score: Number(score),
        answerPicked: answers,
        isCompleted: true,
      },
    });
    console.error("saved Ok", "OK");
    return NextResponse.json({ success: true, message: "ok" }, { status: 200 });
  } catch (error) {
    console.error("Error updating exam:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to update exam",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    );
  }
}
