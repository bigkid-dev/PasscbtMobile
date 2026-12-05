import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { examId, studentId, deviceId } = await req.json();
    console.log(examId, studentId, deviceId);

    if (!examId || !studentId || !deviceId) {
      return NextResponse.json(
        { message: "examId, studentId and deviceId are required" },
        { status: 400 },
      );
    }

    const exam = await prisma.exam.findUnique({
      where: { id: examId },
    });

    if (!exam) {
      return NextResponse.json({ message: "Exam not found" }, { status: 404 });
    }

    const now = new Date();

    // Optional: enforce exam window
    // if (now < exam.startTime || now > exam.endTime) {
    //   return NextResponse.json(
    //     { message: "This exam is not active" },
    //     { status: 403 }
    //   );
    // }

    // Check if student already has an active session for this exam
    const existing = await prisma.examSession.findFirst({
      where: {
        examId,
        userId: studentId,
        completedAt: null,
        expiresAt: { gt: now }, // still valid
      },
    });

    if (!existing) {
      // No active session – create one bound to this device

      // Use exam.timeLimit (minutes) or fixed 60 minutes
      const expiresAt = new Date(now.getTime() + exam.timeLimit * 60_000);

      const session = await prisma.examSession.create({
        data: {
          examId,
          userId: studentId,
          deviceId,
          expiresAt,
        },
      });

      return NextResponse.json(
        {
          message: "Exam session started",
          sessionId: session.id,
          expiresAt: session.expiresAt,
        },
        { status: 201 },
      );
    }

    // There is an existing active session:
    if (existing.deviceId === deviceId) {
      // Same device – allow them to continue
      return NextResponse.json(
        {
          message: "Resuming existing session",
          sessionId: existing.id,
          expiresAt: existing.expiresAt,
        },
        { status: 200 },
      );
    }

    // Different device and session still active: block
    return NextResponse.json(
      {
        message:
          "You have already started this exam on another computer. You cannot switch devices while the exam is active.",
      },
      { status: 403 },
    );
  } catch (e) {
    console.error(e);
    return NextResponse.json({ message: "Server error" }, { status: 500 });
  }
}
