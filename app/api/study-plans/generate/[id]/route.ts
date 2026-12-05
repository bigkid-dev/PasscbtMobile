// app/api/study-plans/generate/route.ts

import { NextRequest, NextResponse } from "next/server";
import { StudyPlanGenerator } from "@/lib/algorithm/studyPlan";
import { prisma } from "@/lib/prisma";
import { getUserId } from "@/lib/requests";
// import { getServerSession } from 'next-auth';

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    if (!id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { subjectCodes, config } = await req.json();

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Fetch syllabuses with topics
    const syllabuses = await prisma.syllabus.findMany({
      where: {
        subject: {
          code: {
            in: subjectCodes,
          },
        },
      },
      include: {
        topics: {
          orderBy: {
            order: "asc",
          },
        },
        subject: true,
      },
    });

    if (syllabuses.length === 0) {
      return NextResponse.json(
        { error: "No syllabuses found" },
        { status: 404 },
      );
    }

    // Generate study plans
    const generatedPlans = await StudyPlanGenerator.generateMultiSubjectPlan(
      syllabuses,
      user.id,
      config,
    );

    // Save to database
    const savedPlans = await prisma.$transaction(
      generatedPlans.map((plan: any) =>
        prisma.studyPlan.create({
          data: {
            title: plan.title,
            startDate: plan.startDate,
            endDate: plan.endDate,
            subjectId: plan.subjectId,
            syllabusId: plan.syllabusId,
            userId: plan.userId,
            color: plan.color,
            items: {
              create: plan.items.map((item: any) => ({
                topicId: item.topicId,
                date: item.date,
                duration: item.duration,
                order: item.order,
                notes: item.notes,
              })),
            },
          },
          include: {
            items: {
              include: {
                topic: true,
              },
            },
            subject: true,
            syllabus: true,
          },
        }),
      ),
    );

    return NextResponse.json({ studyPlans: savedPlans }, { status: 201 });
  } catch (error) {
    console.error("Error generating study plans:", error);
    return NextResponse.json(
      { error: "Failed to generate study plans" },
      { status: 500 },
    );
  }
}
