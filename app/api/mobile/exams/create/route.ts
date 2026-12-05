import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMobileAuth } from "@/lib/mobile-auth";

// POST /api/mobile/exams/create
// { subjectCode, questions, testType, timeLimitMinutes }
export async function POST(req: NextRequest) {
  const { user, error } = requireMobileAuth(req);
  if (error) return error;

  const body = await req.json();
  const { subjectCode, questions, testType = "STANDARD", timeLimitMinutes } = body;

  if (!subjectCode) return NextResponse.json({ error: "subjectCode required" }, { status: 400 });
  if (!questions || !Array.isArray(questions) || questions.length === 0) {
    return NextResponse.json({ error: "questions required" }, { status: 400 });
  }

  const subject = await prisma.subject.findUnique({ where: { code: subjectCode.toUpperCase() } });
  if (!subject) return NextResponse.json({ error: `Subject ${subjectCode} not found` }, { status: 404 });

  const timeLimit = timeLimitMinutes
    ? timeLimitMinutes * 60
    : subjectCode.toUpperCase() === "ENG" ? 3600 : 2400;

  try {
    const exam = await prisma.exam.create({
      data: {
        title: `${subject.name} Practice Test`,
        subject: { connect: { id: subject.id } },
        user: { connect: { id: user!.sub } },
        timeLimit,
        type: testType,
        totalQuestion: questions.length,
        questions: {
          create: questions.map((q: Record<string, unknown>) => ({
            text: String(q.text ?? ""),
            options: q.options,
            correctAnswer: Number(q.correctAnswer ?? 0),
            instruction: String(q.instruction ?? ""),
            explanation: String(q.explanation ?? ""),
            fastestSolve: q.fastestSolve ? String(q.fastestSolve) : null,
            tip: q.tip ? String(q.tip) : null,
            type: testType,
            year: q.year ? new Date(`${q.year}-01-01`) : null,
            topicName: q.topicName ? String(q.topicName) : null,
            subTopic: q.subTopic ? String(q.subTopic) : "",
            subjectName: q.subjectName ? String(q.subjectName) : subject.name,
            html: q.html ? String(q.html) : "",
          })),
        },
      },
      include: { questions: { select: { id: true } } },
    });

    return NextResponse.json({
      success: true,
      examId: exam.id,
      questionCount: exam.questions.length,
      timeLimit,
    });
  } catch (e: any) {
    return NextResponse.json({ error: "Failed to create exam", detail: e?.message }, { status: 500 });
  }
}
