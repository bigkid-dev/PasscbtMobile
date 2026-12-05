// pages/api/progress/[userId].ts

import { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma";


export async function GET(
  request: Request,
  context: { params: Promise<{ userId: string }> },
) {
  const { userId } = await context.params;

  if (!userId) {
    return new Response(JSON.stringify({ error: "User ID is required" }), {
      status: 400,
    });
  }

  try {
    const progress = await prisma.progress.findMany({
      where: { userId },
      include: {
        subject: true,
      },
    });

    return new Response(JSON.stringify(progress), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: "Failed to fetch progress" }), {
      status: 500,
    });
  }
}
