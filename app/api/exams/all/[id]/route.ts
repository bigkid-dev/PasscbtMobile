import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const examData = await prisma.allExam.findFirst({
      where: { id },
    });

    return NextResponse.json(
      {
        success: true,
        data: examData,
        message: `Exam created successfully`,
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: `not found`,
      },
      { status: 404 },
    );
  }
}
