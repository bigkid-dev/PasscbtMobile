import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { subject, questions, userId, testType } = body;

    if (!subject) {
      return NextResponse.json(
        { error: "Subject code is required" },
        { status: 400 },
      );
    }

    if (!questions || !Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json(
        { error: "No questions provided" },
        { status: 400 },
      );
    }
    const subjectRecord = await prisma.subject.findUnique({
      where: {
        code: subject.toUpperCase(),
      },
    });

    if (!subjectRecord) {
      return NextResponse.json(
        { error: `Subject with code "${subject}" not found` },
        { status: 404 },
      );
    }
    const exam = await prisma.exam.create({
      data: {
        title: `${subjectRecord.name} Practice Test`,
        subject: {
          connect: {
            id: subjectRecord.id,
          },
        },
        timeLimit: subject === "ENG" ? 60 * 60 : 40 * 60,
        user: {
          connect: {
            id: userId,
          },
        },
        questions: {
          create: questions.map((q: any, index: number) => ({
            text: q.text,
            options: q.options,
            correctAnswer: q.correctAnswer,
            instruction: q.instruction,
            explanation: q.explanation,
            fastestSolve: q.fastestSolve,
            tip: q.tip,
            type: q.type,
            year: q.year ? new Date(q.year) : null,
            topicName: q.topicName,
            subTopic: q.subTopic,
            subjectName: q.subjectName,
            // isCalc: q.isCalc || false,
          })),
        },
        type: testType,
      },
      include: {
        questions: {},
      },
    });

    return NextResponse.json({
      success: true,
      examId: exam.id,
      examTitle: exam.title,
      // questionsCount: exam.questions.length,
      message: `Exam created successfully`,
    });
  } catch (error: any) {
    console.error("Error creating exam:", error);
    console.error("Error details:", error.message);

    // More detailed error response
    return NextResponse.json(
      {
        error: "Failed to create exam",
        details: error.message,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 },
    );
  }
}
