// pages/api/topics/completion/[userId].ts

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
    const topicsCompletion = await prisma.topicCompletion.findMany({
      where: { userId: userId as string },
      include: {
        topic: true, // Include topic data
      },
    });
    return new Response(JSON.stringify({ message: "ok" }), {
      status: 200,
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Failed to fetch topic completion data" }),
      {
        status: 500,
      },
    );
  }
}
