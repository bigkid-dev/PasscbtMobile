import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMobileAuth } from "@/lib/mobile-auth";
import { ExamType } from "@prisma/client";

// POST /api/mobile/questions/session
// { subjectIds, board, yearFrom, yearTo, limit, mode, topicId? }
export async function POST(req: NextRequest) {
  const { user, error } = requireMobileAuth(req);
  if (error) return error;

  const body = await req.json();
  const { subjectIds, board, yearFrom = 2010, yearTo = 2024, limit = 40, mode = "STANDARD", topicId } = body;

  if (!subjectIds || !Array.isArray(subjectIds) || subjectIds.length === 0) {
    return NextResponse.json({ error: "subjectIds required" }, { status: 400 });
  }

  try {
    const examType = modeToExamType(mode);

    const subjects = await prisma.subject.findMany({
      where: { id: { in: subjectIds } },
    });

    const subjectNames = subjects.map((s) => s.name);

    const validBoards = ["JAMB", "WAEC", "NECO", "GCE", "POST_UTME"]
    const normalizedBoard = validBoards.includes((board ?? "").toUpperCase())
      ? board.toUpperCase()
      : "JAMB"

    const whereClause: Record<string, unknown> = {
      subjectName: { in: subjectNames },
      board: normalizedBoard,
      year: {
        gte: new Date(Date.UTC(yearFrom, 0, 1)),
        lte: new Date(Date.UTC(yearTo, 11, 31)),
      },
    };

    if (topicId) whereClause.topicId = topicId;

    const totalAvailable = await prisma.question.count({ where: whereClause });

    if (totalAvailable === 0) {
      return NextResponse.json({ questions: [], total: 0, examType });
    }

    // Random offset for variety
    const skip = totalAvailable > limit
      ? Math.floor(Math.random() * (totalAvailable - limit))
      : 0;

    const questions = await prisma.question.findMany({
      where: whereClause,
      skip,
      take: limit,
    });

    const shuffled = questions.sort(() => Math.random() - 0.5);

    const formatted = shuffled.map((q) => ({
      id: q.id,
      text: q.text,
      html: q.html,
      options: q.options,
      correctAnswer: q.correctAnswer,
      instruction: q.instruction,
      explanation: q.explanation,
      year: q.year ? new Date(q.year).getFullYear() : null,
      topicName: q.topicName,
      subTopic: q.subTopic,
      subjectName: q.subjectName,
      difficulty: q.difficulty,
      type: q.type,
      tip: q.tip,
    }));

    return NextResponse.json({ questions: formatted, total: formatted.length, examType });
  } catch (e: any) {
    return NextResponse.json({ error: "Failed to fetch questions", detail: e?.message }, { status: 500 });
  }
}

function modeToExamType(mode: string): ExamType {
  const map: Record<string, ExamType> = {
    mock_exam: "STANDARD",
    speed_test: "SPEED",
    topic_quiz: "KNOWLEDGE",
    weak_areas: "KNOWLEDGE",
    STANDARD: "STANDARD",
    SPEED: "SPEED",
    KNOWLEDGE: "KNOWLEDGE",
    AI_PREDICTED: "AI_PREDICTED",
  };
  return map[mode] ?? "STANDARD";
}
