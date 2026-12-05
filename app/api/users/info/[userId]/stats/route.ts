import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  context: { params: Promise<{ userId: string }> },
) {
  const { userId } = await context.params;

  try {
    // Get user with all related data
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        topicCompletion: true,
        exams: {
          where: { isCompleted: true },
          select: { score: true },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 400 });
    }

    // Calculate stats
    const topicsCompleted = user.topicCompletion.length;

    // Average score from completed exams
    const examScores = user.exams.map((exam) => exam.score);
    const averageScore =
      examScores.length > 0
        ? Math.round(examScores.reduce((a, b) => a + b, 0) / examScores.length)
        : 0;

    // Study time in hours (from minutes)
    const studyTimeHours = Math.floor(user.totalStudyMinutes / 60);
    const studyTimeMinutes = user.totalStudyMinutes % 60;
    const studyTime = `${studyTimeHours}h ${studyTimeMinutes}m`;

    // Completion rate - topics completed vs total topics available
    const totalTopics = await prisma.topic.count();
    const completionRate =
      totalTopics > 0 ? Math.round((topicsCompleted / totalTopics) * 100) : 0;

    return NextResponse.json(
      {
        success: true,
        data: {
          topicsCompleted,
          averageScore,
          studyTime,
          studyTimeMinutes: user.totalStudyMinutes,
          completionRate,
          lastActiveAt: user.lastActiveAt,
          hasOnboarded: user.hasOnboarded,
        },
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching user stats:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
