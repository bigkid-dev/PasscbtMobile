import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { examsId, userId } = body;

    console.log(examsId, userId, "examsId, userId")

    if (!examsId || !Array.isArray(examsId) || examsId.length === 0) {
      return NextResponse.json({ error: "No ID provided" }, { status: 400 });
    }
    const exam = await prisma.allExam.create({
      data: {
        examsId: examsId,
        user: {
          connect: {
            id: userId,
          },
        },
      },
    });

    return NextResponse.json({
      success: true,
      examId: exam.id,
      message: `Exam created successfully`,
    });
  } catch (error: any) {
    console.error("Error creating exam:", error);
    console.error("Error details:", error.message);

    // More detailed error response
    return NextResponse.json(
      {
        error: "Failed to create exam",
        details: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 },
    );
  }
}
