import { NextResponse } from "next/server";
import { dbUtils } from "@/lib/action";
import type { UIExam } from "@/utils/types";

export async function POST(req: Request) {
  const body: UIExam = await req.json();

  const exam = await dbUtils.saveExam(body);

  return NextResponse.json(exam);
}

export async function GET() {
  const exams = await dbUtils.getExams();
  return NextResponse.json(exams);
}

