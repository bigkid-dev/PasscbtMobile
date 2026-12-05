import { NextRequest, NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { transformNoteToBlocks } from "@/lib/noteTransformer"

// GET /api/notes?topicId=xxx&raw=1
// raw=1 returns original DB fields
// default returns block array
export async function GET(req: NextRequest) {
  const topicId = req.nextUrl.searchParams.get("topicId")
  const raw = req.nextUrl.searchParams.get("raw") === "1"

  if (!topicId) {
    return NextResponse.json({ error: "topicId is required" }, { status: 400 })
  }

  try {
    const note = await prisma.noteContent.findFirst({
      where: { topicId },
      include: {
        subContent: {
          orderBy: { order: "asc" },
        },
        topic: {
          include: {
            syllabus: {
              include: { subject: true },
            },
          },
        },
      },
    })

    if (!note) {
      return NextResponse.json({ error: "Note not found" }, { status: 404 })
    }

    // Return raw if requested
    if (raw) {
      return NextResponse.json(note)
    }

    const topic = (note as any).topic
    const subject = topic?.syllabus?.subject

    // Transform to block format
    const blocks = transformNoteToBlocks({
      id: note.id,
      content: note.content,
      summary: note.summary,
      keyTerms: note.keyTerms,
      examTips: note.examTips,
      memoryTrick: note.memoryTrick,
      html: note.html,
      calculations: (note as any).calculations ?? [],
      subContent: note.subContent.map((s: any) => ({
        id: s.id,
        order: s.order,
        content: s.content,
        summary: s.summary,
        keyTerms: s.keyTerms,
        examTips: s.examTips,
        memoryTrick: s.memoryTrick,
        html: s.html,
        type: s.type,
        calculations: s.calculations ?? [],
      })),
    })

    return NextResponse.json({
      topicId,
      subject: subject?.name ?? "",
      subjectCode: subject?.code ?? "",
      title: topic?.title ?? "",
      syllabusPosition: topic?.order ?? 0,
      examBoards: ["JAMB", "WAEC", "NECO"],
      frequency: "high",
      estimatedReadMinutes: Math.max(5, Math.ceil(note.content.length / 1200)),
      content: blocks,
    })
  } catch (error) {
    console.error("Notes API error:", error)
    return NextResponse.json({ error: "Failed to fetch note" }, { status: 500 })
  }
}
