import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMobileAuth } from "@/lib/mobile-auth";

// POST /api/mobile/topics/completion  { topicId, subjectId, isComplete }
export async function POST(req: NextRequest) {
  const { user, error } = requireMobileAuth(req);
  if (error) return error;

  const { topicId, subjectId, isComplete } = await req.json();
  if (!topicId || !subjectId) {
    return NextResponse.json({ error: "topicId and subjectId required" }, { status: 400 });
  }

  try {
    await prisma.topicsCompleted.upsert({
      where: {
        id: `${user!.sub}_${topicId}`,
      },
      create: {
        id: `${user!.sub}_${topicId}`,
        userId: user!.sub,
        topicId,
        subjectId,
        isComplete: isComplete ?? true,
        lastViewed: new Date(),
      },
      update: {
        isComplete: isComplete ?? true,
        lastViewed: new Date(),
      },
    });

    // Also upsert TopicCompletion for backwards compat
    await prisma.topicCompletion.upsert({
      where: { userId_topicId: { userId: user!.sub, topicId } },
      create: { userId: user!.sub, topicId, completed: isComplete ?? true, dateCompleted: new Date() },
      update: { completed: isComplete ?? true, dateCompleted: new Date() },
    });

    return NextResponse.json({ message: "Topic completion recorded" });
  } catch (e: any) {
    return NextResponse.json({ error: "Failed to record completion", detail: e?.message }, { status: 500 });
  }
}

// GET /api/mobile/topics/completion?userId=xxx
export async function GET(req: NextRequest) {
  const { user, error } = requireMobileAuth(req);
  if (error) return error;

  try {
    const completions = await prisma.topicsCompleted.findMany({
      where: { userId: user!.sub },
      select: { topicId: true, subjectId: true, isComplete: true, lastViewed: true },
    });
    return NextResponse.json({ completions });
  } catch {
    return NextResponse.json({ error: "Failed to fetch completions" }, { status: 500 });
  }
}
