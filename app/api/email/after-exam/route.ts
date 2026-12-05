// app/api/exams/send-outreach/route.ts
import { Resend } from "resend";
import ExamResultEmail from "@/components/email/outro/template";
import { prisma } from "@/lib/prisma";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  const { email, score } = await request.json();

  try {
    const { data, error } = await resend.emails.send({
      from: "PassCBT <welcome@info.passcbt.com>",
      to: [email],
      subject: "Your PassCBT Mock Exam result is out",
      react: ExamResultEmail({
        studentEmail: email,
        score: score,
      }),
    });

    if (error) {
      return Response.json({ error }, { status: 500 });
    }

    try {
      await prisma.outreach.create({
        data: {
          email,
        },
      });
    } catch (error) {
      console.log(error);
    }

    return Response.json({ success: true, data });
  } catch (error) {
    console.log(error);
    return Response.json({ error }, { status: 500 });
  }
}
