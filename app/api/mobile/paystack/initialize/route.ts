import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMobileAuth } from "@/lib/mobile-auth";
import { initializeTransaction, MONTHLY_PLAN_CODE, MONTHLY_AMOUNT_KOBO } from "@/lib/paystack";

// POST /api/mobile/paystack/initialize  { email?, coupon? }
// Single ₦1,000/month recurring plan — no tiers
export async function POST(req: NextRequest) {
  // Allow both authenticated and unauthenticated (pricing page before login)
  let userId: string | null = null;
  let userEmail: string | null = null;

  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;

  if (token) {
    const { user } = await import("@/lib/mobile-auth").then(m => ({ user: m.getMobileUser(req) }));
    userId = user?.sub ?? null;
  }

  const body = await req.json().catch(() => ({}));
  const { email: bodyEmail, coupon } = body as { email?: string; coupon?: string };

  // Get email — from body (pricing page) or from DB (authenticated)
  if (userId) {
    const dbUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });
    userEmail = dbUser?.email ?? bodyEmail ?? null;
  } else {
    userEmail = bodyEmail ?? null;
  }

  if (!userEmail) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  let amount = MONTHLY_AMOUNT_KOBO;
  let affiliateId: string | undefined;
  let splitConfig: unknown;

  // Coupon handling
  if (coupon) {
    const affiliate = await prisma.affiliate.findFirst({
      where: { couponCode: coupon, couponExpired: false },
    });
    if (!affiliate) {
      return NextResponse.json({ error: "Invalid or expired coupon code" }, { status: 400 });
    }
    // ₦200 discount
    amount = Math.max(amount - 20000, 50000);
    affiliateId = affiliate.id;

    if (affiliate.subaccountCode && amount >= 100000) {
      splitConfig = {
        type: "flat",
        bearer_type: "account",
        subaccounts: [{ subaccount: affiliate.subaccountCode, share: 10000 }],
      };
    }
  }

  const data = await initializeTransaction({
    email: userEmail,
    amount,
    ...(MONTHLY_PLAN_CODE ? { plan: MONTHLY_PLAN_CODE } : {}),
    ...(splitConfig ? { split: splitConfig } : {}),
    metadata: {
      purpose: "passcbt_subscription",
      plan: "monthly",
      userId: userId ?? null,
      coupon: coupon ?? null,
      affiliateId: affiliateId ?? null,
    },
  });

  if (!data?.status) {
    return NextResponse.json({ error: "Payment initialization failed", details: data }, { status: 400 });
  }

  // Log transaction
  await prisma.transaction.create({
    data: {
      email: userEmail,
      referenceId: data.data.reference,
      type: "Subscribe",
      isPending: true,
      productName: "PassCBT Monthly — ₦1,000",
      amount: amount / 100,
      ...(affiliateId ? { transactionId: affiliateId } : {}),
    },
  });

  return NextResponse.json({
    authorization_url: data.data.authorization_url,
    reference: data.data.reference,
    access_code: data.data.access_code,
    amount,
  });
}
