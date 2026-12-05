import WelcomeEmail from "@/components/email/welcome/template";
import { NextRequest } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { email, firstName } = body;
  try {
    const { data, error } = await resend.emails.send({
      from: "PassCBT <welcome@info.passcbt.com>",
      to: [email],
      subject: "Welcome to PassCBT",
      react: WelcomeEmail({ firstName }),
    });

    if (error) {
      console.log(error);
      return Response.json({ error }, { status: 500 });
    }

    return Response.json(data);
  } catch (error) {
    return Response.json({ error }, { status: 500 });
  }
}
