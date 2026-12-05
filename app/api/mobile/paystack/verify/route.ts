import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMobileAuth } from "@/lib/mobile-auth";
import { verifyTransaction } from "@/lib/paystack";

// POST /api/mobile/paystack/verify  { reference }
export async function POST(req: NextRequest) {
  const { reference } = await req.json().catch(() => ({}));
  if (!reference) return NextResponse.json({ error: "reference required" }, { status: 400 });

  const payload = await verifyTransaction(reference);

  if (!payload?.status || payload?.data?.status !== "success") {
    return NextResponse.json({ error: "Payment not verified", status: payload?.data?.status }, { status: 400 });
  }

  const metadata = payload.data.metadata ?? {};
  const { userId, affiliateId } = metadata;

  // Activate subscription
  if (userId) {
    await prisma.user.update({
      where: { id: userId },
      data: {
        plan: "monthly",
        period: "monthly",
        paystackCustomerId: payload.data.customer?.customer_code ?? null,
        subscriptionCode: payload.data.subscription_code ?? null,
      },
    });
  }

  // Mark transaction paid
  const tx = await prisma.transaction.findFirst({ where: { referenceId: reference } });
  if (tx) {
    await prisma.transaction.update({ where: { id: tx.id }, data: { isPending: false, hasPaid: true } });
  }

  // Credit affiliate
  if (affiliateId) {
    await prisma.affiliate.update({
      where: { id: affiliateId },
      data: { sales: { increment: 1 }, acctBalance: { increment: 1000 } },
    });
  }

  return NextResponse.json({ success: true, message: "Subscription activated", plan: "monthly" });
}
