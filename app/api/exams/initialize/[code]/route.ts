import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// GET /api/exams/initialize/[code]?board=JAMB&yearFrom=2010&yearTo=2024
export async function GET(request: Request, context: any) {
  const { code } = await context.params;
  const { searchParams } = new URL(request.url);

  const board = searchParams.get("board") ?? "JAMB";
  const yearFrom = searchParams.get("yearFrom");
  const yearTo = searchParams.get("yearTo");

  const validBoards = ["JAMB", "WAEC", "NECO", "GCE", "POST_UTME"];
  const normalizedBoard = validBoards.includes(board.toUpperCase())
    ? (board.toUpperCase() as "JAMB" | "WAEC" | "NECO" | "GCE" | "POST_UTME")
    : "JAMB";

  try {
    const where: Record<string, unknown> = {
      subjectName: code,
      board: normalizedBoard,
    };

    if (yearFrom || yearTo) {
      where.year = {
        ...(yearFrom ? { gte: new Date(`${yearFrom}-01-01`) } : {}),
        ...(yearTo ? { lte: new Date(`${yearTo}-12-31`) } : {}),
      };
    }

    const questions = await prisma.question.findMany({ where });

    // If no questions found for board, fall back to JAMB
    if (questions.length === 0 && normalizedBoard !== "JAMB") {
      const fallback = await prisma.question.findMany({
        where: { subjectName: code, board: "JAMB" },
      });
      return NextResponse.json(fallback, { status: 200 });
    }

    return NextResponse.json(questions, { status: 200 });
  } catch (error) {
    return NextResponse.json({ error: String(error) }, { status: 400 });
  }
}
