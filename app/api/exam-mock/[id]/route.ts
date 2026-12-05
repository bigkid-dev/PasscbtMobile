import { NextResponse } from "next/server";
import { dbUtils } from "@/lib/action";
import { prisma } from "@/lib/prisma";

export async function PATCH(req: Request, context: any) {
  const { id } = await context.params;
  const { isPublished } = await req.json();
  const exam = await dbUtils.togglePublish(id, isPublished);
  return NextResponse.json(exam);
}

export async function GET(req: Request, context: any) {
  const { id } = await context.params;

  const exam = await prisma.exam.findFirst({
    where: {
      id,
    },
    include: {
      questions: true,
    },
  });
  return NextResponse.json(exam, { status: 200 });
}

export async function DELETE(req: Request, context: any) {
  const { id } = await context.params;
  try {
    await prisma.$transaction([
      prisma.question.deleteMany({
        where: { examId: id },
      }),
      prisma.exam.delete({
        where: { id },
      }),
    ]);
    // const deleteExam = await dbUtils.deleteExam(id);
    return NextResponse.json(
      { message: "deleted sucessfully" },
      { status: 200 },
    );
  } catch (e) {
    return NextResponse.json(
      { message: `Cant delete - ${e}` },
      { status: 400 },
    );
  }
}
