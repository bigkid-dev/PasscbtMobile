import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyWebhookSignature } from "@/lib/paystack";

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature") ?? "";

  if (!verifyWebhookSignature(rawBody, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
  }

  const event = JSON.parse(rawBody);

  switch (event.event) {
    case "charge.success": {
      const { metadata } = event.data;
      if (!metadata?.userId) break;
      await prisma.user.update({
        where: { id: metadata.userId },
        data: { plan: metadata.plan ?? "utme", period: metadata.period ?? "monthly" },
      });
      const tx = await prisma.transaction.findFirst({ where: { referenceId: event.data.reference } });
      if (tx) {
        await prisma.transaction.update({ where: { id: tx.id }, data: { isPending: false, hasPaid: true } });
      }
      break;
    }
    case "subscription.disable":
    case "subscription.not_renew":
    case "invoice.payment_failed": {
      const email = event.data?.customer?.email;
      if (email) {
        await prisma.user.updateMany({ where: { email }, data: { plan: null, period: null } });
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
