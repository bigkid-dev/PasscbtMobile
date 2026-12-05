import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMobileAuth } from "@/lib/mobile-auth";

// GET /api/mobile/notes?topicId=xxx
export async function GET(req: NextRequest) {
  const { user, error } = requireMobileAuth(req);
  if (error) return error;

  const topicId = req.nextUrl.searchParams.get("topicId");
  if (!topicId) return NextResponse.json({ error: "topicId required" }, { status: 400 });

  try {
    const note = await prisma.noteContent.findFirst({
      where: { topicId },
      include: {
        subContent: {
          orderBy: { order: "asc" },
        },
      },
    });

    if (!note) return NextResponse.json({ error: "Note not found" }, { status: 404 });

    const topic = await prisma.topic.findUnique({
      where: { id: topicId },
      include: { syllabus: { include: { subject: true } } },
    });

    // Transform into block-based format for mobile renderer
    const blocks = buildBlocks(note);

    return NextResponse.json({
      topicId,
      subject: topic?.syllabus?.subject?.name ?? "",
      title: topic?.title ?? "",
      syllabusPosition: topic?.order ?? 1,
      examBoards: ["JAMB", "WAEC", "NECO"],
      frequency: "high",
      estimatedReadMinutes: Math.max(5, Math.ceil(note.content.length / 1200)),
      content: blocks,
    });
  } catch (e) {
    return NextResponse.json({ error: "Failed to fetch note" }, { status: 500 });
  }
}

function buildBlocks(note: {
  content: string;
  summary: string;
  keyTerms: unknown;
  examTips: string;
  memoryTrick: string;
  html: string | null;
  calculations: unknown;
  subContent: Array<{
    type: string | null;
    content: string;
    summary: string;
    examTips: string;
    memoryTrick: string;
    html: string | null;
    calculations: unknown;
    keyTerms: unknown;
    order: number | null;
  }>;
}) {
  const blocks: Record<string, unknown>[] = [];

  if (note.content) {
    blocks.push({ type: "paragraph", data: { markdown: note.content } });
  }

  if (note.keyTerms) {
    const terms = parseKeyTerms(note.keyTerms);
    if (terms.length > 0) {
      blocks.push({
        type: "fact_grid",
        data: { columns: 2, items: terms.slice(0, 4).map((t) => ({ iconName: "TargetIcon", title: t.term, markdown: t.definition })) },
      });
    }
  }

  for (const sub of note.subContent ?? []) {
    if (sub.content) {
      blocks.push({ type: "paragraph", data: { markdown: sub.content } });
    }
    if (sub.examTips) {
      blocks.push({ type: "exam_tip", data: { board: "JAMB", markdown: sub.examTips } });
    }
  }

  if (note.examTips) {
    blocks.push({ type: "exam_tip", data: { board: "JAMB", markdown: note.examTips } });
  }

  if (note.summary) {
    const items = note.summary.split("\n").filter(Boolean);
    blocks.push({ type: "summary", data: { items } });
  }

  return blocks;
}

function parseKeyTerms(raw: unknown): Array<{ term: string; definition: string }> {
  try {
    if (Array.isArray(raw)) {
      return raw.map((item) => {
        if (typeof item === "object" && item !== null) {
          const o = item as Record<string, unknown>;
          return { term: String(o.term ?? o.word ?? ""), definition: String(o.definition ?? o.meaning ?? "") };
        }
        return { term: String(item), definition: "" };
      });
    }
    if (typeof raw === "string") {
      const parsed = JSON.parse(raw);
      return parseKeyTerms(parsed);
    }
  } catch {}
  return [];
}
