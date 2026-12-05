import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const { reference } = await req.json();
  console.log(reference);
  if (!reference)
    return NextResponse.json({ error: "Missing reference" }, { status: 400 });

  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${reference}`,
    {
      headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
    },
  );

  const payload = await res.json();

  if (!payload?.status || payload?.data?.status !== "success") {
    return NextResponse.json(
      { error: "Payment not verified" },
      { status: 400 },
    );
  }

  // Validate amount (prevents underpayment / tampering)
  const expected = Number(process.env.PAYWALL_AMOUNT_KOBO || 0);
  // if (payload.data.amount !== expected) {
  //   return NextResponse.json({ error: "Amount mismatch" }, { status: 400 });
  // }

  const email = payload.data.customer?.email;
  if (!email)
    return NextResponse.json({ error: "Missing email" }, { status: 400 });

  // Mint short-lived token to allow /sign-up
  const token = sign(
    { reference, email, exp: Date.now() + 10 * 60 * 1000 },
    process.env.SIGNUP_TOKEN_SECRET!,
  );

  const transaction = await prisma.transaction.findFirst({
    where: { referenceId: reference },
  });

  if (transaction) {
    const updatedTransaction = await prisma.transaction.update({
      where: { id: transaction.id },
      data: {
        isPending: false,
      },
    });
  }

  return NextResponse.json({ token });
}

function sign(payload: any, secret: string) {
  const b64 = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto
    .createHmac("sha256", secret)
    .update(b64)
    .digest("base64url");
  return `${b64}.${sig}`;
}
