import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ userId: string }> },
) {
  const { userId } = await context.params;
  const { minutes = 10 } = await req.json(); 

  try {
    const user = await prisma.user.update({
      where: { id: userId },
      data: {
        totalStudyMinutes: {
          increment: minutes,
        },
        lastActiveAt: new Date(),
      },
      select: {
        totalStudyMinutes: true,
        lastActiveAt: true,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        totalStudyHours: (user.totalStudyMinutes / 60).toFixed(1),
        totalStudyMinutes: user.totalStudyMinutes,
        lastActiveAt: user.lastActiveAt,
      },
    });
  } catch (error) {
    return NextResponse.json({ success: false, messager: error });
  }
}
