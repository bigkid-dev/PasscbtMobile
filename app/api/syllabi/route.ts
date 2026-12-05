import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { codes } = await req.json();

    if (!codes || !Array.isArray(codes) || codes.length === 0) {
      return new NextResponse("Subject code data is required", { status: 400 });
    }

    const syllabus = await prisma.syllabus.findMany({
      where: {
        subject: {
          code: {
            in: codes.map((c) => c.code),
          },
        },
      },
      include: {
        topics: {
          include: {
            subtopics: true,
          },
        },
      },
    });
    
    console.log(syllabus);
    return NextResponse.json(syllabus, { status: 200 });
  } catch (error) {
    console.error(error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
