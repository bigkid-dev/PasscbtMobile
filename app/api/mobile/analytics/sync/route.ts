import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMobileAuth } from "@/lib/mobile-auth";

// POST /api/mobile/analytics/sync  { studyMinutes, topicId, subjectId }
export async function POST(req: NextRequest) {
  const { user, error } = requireMobileAuth(req);
  if (error) return error;

  const { studyMinutes = 0 } = await req.json();

  try {
    if (studyMinutes > 0) {
      await prisma.user.update({
        where: { id: user!.sub },
        data: {
          totalStudyMinutes: { increment: Math.min(studyMinutes, 480) },
          lastActiveAt: new Date(),
        },
      });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to sync analytics" }, { status: 500 });
  }
}
