import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMobileAuth } from "@/lib/mobile-auth";

// GET /api/mobile/analytics/overall
export async function GET(req: NextRequest) {
  const { user, error } = requireMobileAuth(req);
  if (error) return error;

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: user!.sub },
      include: {
        exams: { where: { isCompleted: true }, select: { score: true, totalQuestion: true, createdAt: true, type: true } },
        topicsCompleted: { where: { isComplete: true } },
        topicCompletion: { where: { completed: true } },
        progress: { include: { subject: true } },
      },
    });

    if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const completedExams = dbUser.exams;
    const scores = completedExams.map((e) => e.score);
    const averageScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

    // Weekly activity — last 7 days
    const today = new Date();
    const weekActivity = Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - i));
      const dayExams = completedExams.filter((e) => {
        const d = new Date(e.createdAt);
        return d.toDateString() === date.toDateString();
      });
      return {
        date: date.toISOString().split("T")[0],
        questionsAnswered: dayExams.reduce((acc, e) => acc + e.totalQuestion, 0),
        averageScore: dayExams.length > 0 ? Math.round(dayExams.reduce((a, e) => a + e.score, 0) / dayExams.length) : 0,
        xpEarned: dayExams.reduce((acc, e) => acc + e.score, 0),
      };
    });

    const subjectPerformance = dbUser.progress.map((p) => ({
      subjectId: p.subjectId,
      subjectName: p.subject.name,
      averageScore: p.progress,
      completedTopics: dbUser.topicsCompleted.filter((t) => t.subjectId === p.subjectId).length,
    }));

    return NextResponse.json({
      overall: {
        averageScore,
        totalExams: completedExams.length,
        topicsCompleted: dbUser.topicsCompleted.length,
        studyTimeMinutes: dbUser.totalStudyMinutes,
      },
      weekActivity,
      subjectPerformance,
    });
  } catch {
    return NextResponse.json({ error: "Failed to fetch analytics" }, { status: 500 });
  }
}
