import { prisma } from "@/lib/prisma";
import { subjectData } from "@/lib/data";
import { redirect } from "next/navigation";

export async function GET(
  req: Request,
  context: { params: Promise<{ userId: string }> },
) {
  const { userId } = await context.params;

  if (!userId) {
    return new Response(JSON.stringify({ error: "User ID is required" }), {
      status: 400,
    });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        subjects: true,
      },
    });


    if (!user) {
      return new Response(JSON.stringify({ error: "User not found" }), {
        status: 404,
      });
    }

    // Create a map of subject names to their database IDs
    const subjectIdMap = new Map(
      user.subjects.map(subject => [subject.name, subject.id])
    );

    const userSubjects = subjectData
      .filter((subject) => 
        user.subjects.some(s => s.name === subject.name)
      )
      .map(subject => ({
        ...subject,
        id: subjectIdMap.get(subject.name) // Add the database ID from the user's subjects
      }));
    
    console.log(userSubjects);
    return new Response(JSON.stringify(userSubjects), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error fetching user subjects:", error);
    return new Response(JSON.stringify({ error: "Failed to fetch subjects" }), {
      status: 500,
    });
  }
}