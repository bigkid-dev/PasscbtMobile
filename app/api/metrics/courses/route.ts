import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";

export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 },
      );
    }

    // Get all subjects with their syllabi and topics
    const subject = await prisma.subject.findMany({
      include: {
        syllabi: {
          include: {
            topics: true,
          },
        },
      },
    });

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        subjects: true,
      },
    });

    if (!user) {
      return new Response(JSON.stringify({ error: "User not found" }), {
        status: 404,
      });
    }

    const userSubjectNames = user.subjects.map((subject) => subject.name);

    const subjects = subject.filter((subject) =>
      userSubjectNames.includes(subject.name),
    );

    // Process subjects to get topics summary
    const subjectsSummary = await Promise.all(
      subjects.map(async (subject) => {
        // Get all topics from all syllabi for this subject
        const allTopics =
          subject.syllabi?.flatMap((syllabus) => syllabus.topics) || [];
        const totalTopics = allTopics.length;

        // Get completed topics count for this subject and user
        const completedTopics = await prisma.topicsCompleted.count({
          where: {
            userId: userId,
            subjectId: subject.id,
            isComplete: true,
          },
        });

        // Calculate completion percentage
        const completionPercentage =
          totalTopics > 0
            ? Math.round((completedTopics / totalTopics) * 100)
            : 0;

        return {
          name: subject.name,
          completionPercentage,
          totalTopics,
          completedTopics,
        };
      }),
    );

    // Get recent activity (last 5 topic completions/viewings)
    const recentActivity = await prisma.topicsCompleted.findMany({
      where: {
        userId: userId,
        isComplete: true,
      },
      include: {
        topic: {
          include: {
            syllabus: {
              include: {
                subject: true,
              },
            },
          },
        },
        subject: true,
      },
      orderBy: {
        lastViewed: "desc",
      },
      take: 5,
    });

    // Format recent activity with proper time ago
    const formattedRecentActivity = recentActivity.map((activity) => {
      // Get subject from either direct relation or through topic/syllabus
      const subjectName =
        activity.subject?.name ||
        activity.topic?.syllabus?.subject?.name ||
        "Unknown Subject";

      return {
        title: `${activity.topic?.title || "Unknown Topic"} ${getActivityType(activity.topic)}`,
        timeAgo: formatTimeAgo(activity.lastViewed),
        score: generateRandomScore(), // Replace with actual score from your data
        subject: subjectName,
        lastViewed: activity.lastViewed.toISOString(),
      };
    });

    // Sort subjects by completion percentage and filter out subjects with no topics
    const filteredSubjects = subjectsSummary
      .filter((subject) => subject.totalTopics > 0)
      .sort((a, b) => b.completionPercentage - a.completionPercentage);

    const response = {
      subjects: filteredSubjects,
      recentActivity: formattedRecentActivity,
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("Dashboard error:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 },
    );
  }
}

// Helper function to determine activity type based on topic title
function getActivityType(topic: any): string {
  if (!topic || !topic.title) return "Activity";

  const topicTitle = topic.title.toLowerCase();

  if (
    topicTitle.includes("quiz") ||
    topicTitle.includes("test") ||
    topicTitle.includes("exam")
  ) {
    return "Quiz";
  }
  if (topicTitle.includes("read") || topicTitle.includes("reading")) {
    return "Reading";
  }
  if (
    topicTitle.includes("practice") ||
    topicTitle.includes("exercise") ||
    topicTitle.includes("problem")
  ) {
    return "Practice";
  }
  if (topicTitle.includes("note") || topicTitle.includes("summary")) {
    return "Notes";
  }
  if (topicTitle.includes("video") || topicTitle.includes("watch")) {
    return "Video";
  }

  // Check content field for clues if title doesn't specify
  if (topic.content) {
    const content = topic.content.toLowerCase();
    if (content.includes("quiz") || content.includes("test")) return "Quiz";
    if (content.includes("practice")) return "Practice";
  }

  return "Activity";
}

// Helper function to format time ago
function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  const intervals = {
    year: 31536000,
    month: 2592000,
    week: 604800,
    day: 86400,
    hour: 3600,
    minute: 60,
  };

  for (const [unit, seconds] of Object.entries(intervals)) {
    const interval = Math.floor(diffInSeconds / seconds);
    if (interval >= 1) {
      return `${interval} ${unit}${interval > 1 ? "s" : ""} ago`;
    }
  }

  return "Just now";
}

// Helper function to generate random score (replace with actual data)
function generateRandomScore(): number {
  return Math.floor(Math.random() * 20) + 80; // 80-100 range
}
