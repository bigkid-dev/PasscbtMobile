import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";
import { ExamType } from "@prisma/client";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const testType: ExamType = (searchParams.get("testType") ||
    "STANDARD") as ExamType;

  const exams = await prisma.exam.findMany({
    where: { userId: id, type: testType },
    include: {
      subject: true,
      results: {
        where: {
          studentId: id,
        },
        take: 1,
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const formattedExams = exams.map((exam) => ({
    id: exam.id,
    title: exam.title,
    subject: exam.subject?.name || "Unknown",
    subjectCode: exam.subject?.code,
    timeLimit: exam.timeLimit,
    startTime: exam.startTime?.toISOString(),
    endTime: exam.endTime?.toISOString(),
    isCompleted: exam.isCompleted,
    createdAt: exam.createdAt.toISOString(),
    score: exam.score || 0,
    timeTaken: exam.timeTaken || 0,
    totalQuestions: exam.totalQuestion || 40,
    type: exam.type,
  }));

  return NextResponse.json(formattedExams, { status: 200 });
}
