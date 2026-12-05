import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMobileAuth } from "@/lib/mobile-auth";

// GET /api/mobile/topics?subjectId=xxx
export async function GET(req: NextRequest) {
  const { user, error } = requireMobileAuth(req);
  if (error) return error;

  const subjectId = req.nextUrl.searchParams.get("subjectId");
  if (!subjectId) return NextResponse.json({ error: "subjectId required" }, { status: 400 });

  try {
    const syllabi = await prisma.syllabus.findMany({
      where: { subjectId },
      orderBy: { order: "asc" },
      include: {
        topics: {
          orderBy: { order: "asc" },
          include: {
            topicsCompleted: { where: { userId: user!.sub } },
          },
        },
      },
    });

    const topics = syllabi.flatMap((syllabus, si) =>
      syllabus.topics.map((topic, ti) => ({
        id: topic.id,
        title: topic.title,
        syllabusId: topic.syllabusId,
        syllabusTitle: syllabus.title,
        order: topic.order ?? ti + 1,
        syllabusOrder: syllabus.order ?? si + 1,
        isComplete: topic.topicsCompleted[0]?.isComplete ?? false,
        lastViewed: topic.topicsCompleted[0]?.lastViewed ?? null,
        estimatedReadMinutes: 8,
        frequency: "medium",
      }))
    );

    return NextResponse.json({ topics });
  } catch {
    return NextResponse.json({ error: "Failed to fetch topics" }, { status: 500 });
  }
}
