import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMobileAuth } from "@/lib/mobile-auth";

// GET /api/mobile/leaderboard?scope=national
export async function GET(req: NextRequest) {
  const { user, error } = requireMobileAuth(req);
  if (error) return error;

  try {
    const board = await prisma.leaderboard.findMany({
      orderBy: { points: "desc" },
      take: 100,
      include: {
        user: {
          select: { id: true, firstName: true, lastName: true, imageUrl: true },
        },
      },
    });

    const entries = board.map((entry, idx) => ({
      rank: idx + 1,
      userId: entry.userId,
      displayName: `${entry.user?.firstName ?? ""} ${entry.user?.lastName ?? ""}`.trim() || "Anonymous",
      avatarInitials: getInitials(entry.user?.firstName, entry.user?.lastName),
      xp: entry.points,
      isCurrentUser: entry.userId === user!.sub,
      imageUrl: entry.user?.imageUrl ?? null,
    }));

    const myEntry = entries.find((e) => e.isCurrentUser);

    return NextResponse.json({ entries, myEntry: myEntry ?? null, total: entries.length });
  } catch {
    return NextResponse.json({ error: "Failed to fetch leaderboard" }, { status: 500 });
  }
}

function getInitials(first?: string | null, last?: string | null) {
  const f = first?.charAt(0)?.toUpperCase() ?? "";
  const l = last?.charAt(0)?.toUpperCase() ?? "";
  return (f + l) || "??";
}
