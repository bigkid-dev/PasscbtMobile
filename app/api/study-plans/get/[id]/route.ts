import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET(
  req: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  const data = await prisma.studyPlan.findMany({
    where: { userId: id },
    include: {
      items: {
        include: {
          topic: true,
        },
      },
      subject: true,
    },
  });

  return NextResponse.json(data, { status: 200 });
}
