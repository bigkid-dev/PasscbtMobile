import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMobileAuth } from "@/lib/mobile-auth";

// POST /api/mobile/exams/sync  { examId, score, answers, timeTaken, isCompleted }
export async function POST(req: NextRequest) {
  const { user, error } = requireMobileAuth(req);
  if (error) return error;

  const { examId, score, answers, timeTaken, isCompleted = true } = await req.json();

  if (!examId) return NextResponse.json({ error: "examId required" }, { status: 400 });

  try {
    const exam = await prisma.exam.findFirst({ where: { id: examId, userId: user!.sub } });
    if (!exam) return NextResponse.json({ error: "Exam not found" }, { status: 404 });

    await prisma.exam.update({
      where: { id: examId },
      data: {
        score: Number(score ?? 0),
        answerPicked: answers,
        timeTaken: Number(timeTaken ?? 0),
        isCompleted,
        completedAt: isCompleted ? new Date() : undefined,
      },
    });

    // Update leaderboard
    if (isCompleted && score != null) {
      await prisma.leaderboard.upsert({
        where: { id: `${user!.sub}_board` },
        create: { id: `${user!.sub}_board`, userId: user!.sub, points: Number(score), rank: 0 },
        update: { points: { increment: Number(score) } },
      });
    }

    return NextResponse.json({ success: true });
  } catch (e: any) {
    return NextResponse.json({ error: "Failed to sync exam", detail: e?.message }, { status: 500 });
  }
}

// GET /api/mobile/exams/sync?type=STANDARD
export async function GET(req: NextRequest) {
  const { user, error } = requireMobileAuth(req);
  if (error) return error;

  const type = req.nextUrl.searchParams.get("type") ?? "STANDARD";

  try {
    const exams = await prisma.exam.findMany({
      where: { userId: user!.sub, type: type as never },
      include: { subject: { select: { name: true, code: true } } },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({
      exams: exams.map((e) => ({
        id: e.id,
        title: e.title,
        subject: e.subject?.name ?? "",
        subjectCode: e.subject?.code ?? "",
        score: e.score,
        totalQuestions: e.totalQuestion,
        timeTaken: e.timeTaken,
        isCompleted: e.isCompleted,
        createdAt: e.createdAt,
        type: e.type,
      })),
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch exams" }, { status: 500 });
  }
}
