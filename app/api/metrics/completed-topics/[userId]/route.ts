import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  context: { params: Promise<{ userId: string }> },
) {
  const { userId } = await context.params;

  try {
    const completedTopics = await prisma.topicCompletion.findMany({
      where: {
        userId: userId,
      },
      include: {
        topic: true,
      },
      orderBy: {
        dateCompleted: "desc",
      },
    });

    NextResponse.json({
      success: true,
      data: completedTopics.map((ct) => ({
        ...ct.topic,
        completedAt: ct.dateCompleted,
      })),
    });
  } catch (error) {
    NextResponse.json({ success: false, error }, { status: 500 });
  }
}

export async function POST(
  req: Request,
  context: { params: Promise<{ userId: string }> },
) {
  const { userId } = await context.params;
  const { topicId } = await req.json();

  try {
    const completedTopic = await prisma.topicCompletion.create({
      data: {
        userId: userId,
        topicId: topicId,
        dateCompleted: new Date(),
      },
      include: {
        topic: true,
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    NextResponse.json({
      success: true,
      data: completedTopic,
    });
  } catch (error) {
    NextResponse.json(
      {
        success: false,
        message: "Topic already completed by this user",
      },
      { status: 400 },
    );
  }
}
