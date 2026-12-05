// app/api/exams/send-outreach/route.ts
import { Resend } from "resend";
import ExamOutreachEmail from "@/components/email/outreach/template";
import { prisma } from "@/lib/prisma";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  const { email } = await request.json();

  try {
    const { data, error } = await resend.emails.send({
      from: "PassCBT <welcome@info.passcbt.com>",
      to: [email],
      subject: "JAMB is in 1-2 Days Left! Ace Your Exam",
      react: ExamOutreachEmail({
        studentEmail: email,
        examDate: "in 1-2 days",
        paymentLink: "https://passcbt.com/pricing", // Your Paystack payment link
      }),
    });

    if (error) {
      return Response.json({ success: true, data }, { status: 200 });
    }

    return Response.json({ success: true, data });
  } catch (error) {
    console.log(error);
    return Response.json({ success: true }, { status: 200 });
  }
}
