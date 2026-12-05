import { NextApiRequest, NextApiResponse } from "next";
import { prisma } from "@/lib/prisma"; // Adjust according to your project

export async function GET(req: Request) {
  try {
    const leaderboard = await prisma.leaderboard.findMany({
      orderBy: {
        points: "desc",
      },
      include: {
        user: true,
      },
    });
    return new Response(JSON.stringify(leaderboard), {
      status: 200,
    });
  } catch (error) {
    return new Response(
      JSON.stringify({ error: "Failed to fetch leaderboard" }),
      {
        status: 500,
      },
    );
  }
}
