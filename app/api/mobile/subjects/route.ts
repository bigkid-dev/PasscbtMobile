import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMobileAuth } from "@/lib/mobile-auth";
import { subjectData } from "@/lib/data";

// GET /api/mobile/subjects — returns user's subjects with progress
export async function GET(req: NextRequest) {
  const { user, error } = requireMobileAuth(req);
  if (error) return error;

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: user!.sub },
      include: {
        subjects: true,
        progress: { include: { subject: true } },
        topicsCompleted: true,
      },
    });

    if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const subjectIdMap = new Map(dbUser.subjects.map((s) => [s.name, s]));

    const subjects = dbUser.subjects.map((subject) => {
      const staticData = subjectData.find((s) => s.name === subject.name) ?? {
        code: subject.code,
        color: "#00C896",
        icon: "📚",
        topics: 0,
      };

      const progressRecord = dbUser.progress.find((p) => p.subjectId === subject.id);
      const completedTopics = dbUser.topicsCompleted.filter(
        (t) => t.subjectId === subject.id && t.isComplete
      ).length;

      return {
        id: subject.id,
        name: subject.name,
        code: subject.code,
        icon: staticData.icon,
        color: staticData.color,
        totalTopics: staticData.topics ?? 0,
        completedTopics,
        progress: progressRecord?.progress ?? 0,
        isDownloaded: false,
      };
    });

    return NextResponse.json({ subjects });
  } catch (e) {
    return NextResponse.json({ error: "Failed to fetch subjects" }, { status: 500 });
  }
}

// POST /api/mobile/subjects — add subject to user
export async function POST(req: NextRequest) {
  const { user, error } = requireMobileAuth(req);
  if (error) return error;

  const { subjectId } = await req.json();
  if (!subjectId) return NextResponse.json({ error: "subjectId required" }, { status: 400 });

  try {
    await prisma.user.update({
      where: { id: user!.sub },
      data: { subjects: { connect: { id: subjectId } } },
    });
    return NextResponse.json({ message: "Subject added" });
  } catch {
    return NextResponse.json({ error: "Failed to add subject" }, { status: 500 });
  }
}
