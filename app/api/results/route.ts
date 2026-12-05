import { NextResponse } from "next/server";
import { dbUtils } from "@/lib/action";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const body = await req.json();

  await prisma.exam.update({
    where: { id: body.examId },
    data: {
      isCompleted: true,
    },
  });

  const saved = await dbUtils.saveResult({
    examId: body.examId,
    studentId: body.studentName, // currently studentName
    score: body.score,
    studentClass: body.studentClass,
    totalQuestions: body.totalQuestions,
    timeTaken: body.timeTaken,
    answers: body.answers, 
  });

  return NextResponse.json(saved);
}

export async function GET() {
  const rows = await dbUtils.getResults(); // Prisma ExamResult[]

  const data = rows.map((r) => ({
    id: r.id,
    examId: r.examId,
    studentId: r.studentId ?? "", // if you made it optional
    studentName: r.studentId, // assuming you added this to schema
    studentClass: r.studentClass,
    score: r.score,
    totalQuestions: r.totalQuestions, // Int in Prisma
    answers: r.answer as Record<string, number>, // Json → TS
    dateTaken: r.dateTaken.toISOString(),
    timeTaken: r.timeTaken,
  }));

  return NextResponse.json(data);
}
