import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireMobileAuth } from "@/lib/mobile-auth";
import { getCustomerSubscriptions, cancelSubscription } from "@/lib/paystack";

// GET /api/mobile/paystack/subscription — check active subscription
export async function GET(req: NextRequest) {
  const { user, error } = requireMobileAuth(req);
  if (error) return error;

  const dbUser = await prisma.user.findUnique({
    where: { id: user!.sub },
    select: { email: true, plan: true, period: true },
  });

  if (!dbUser) return NextResponse.json({ error: "User not found" }, { status: 404 });

  if (!dbUser.plan) {
    return NextResponse.json({ active: false, plan: null, period: null });
  }

  // Optionally verify live with Paystack
  try {
    const subs = await getCustomerSubscriptions(dbUser.email!);
    const activeSub = subs?.data?.find((s: Record<string, string>) => s.status === "active");
    return NextResponse.json({
      active: !!activeSub || !!dbUser.plan,
      plan: dbUser.plan,
      period: dbUser.period,
      paystackStatus: activeSub?.status ?? "unknown",
      nextPaymentDate: activeSub?.next_payment_date ?? null,
    });
  } catch {
    return NextResponse.json({ active: !!dbUser.plan, plan: dbUser.plan, period: dbUser.period });
  }
}

// DELETE /api/mobile/paystack/subscription  { code, token }
export async function DELETE(req: NextRequest) {
  const { user, error } = requireMobileAuth(req);
  if (error) return error;

  const { code, token } = await req.json();
  if (!code || !token) return NextResponse.json({ error: "code and token required" }, { status: 400 });

  try {
    const result = await cancelSubscription({ code, token });
    if (!result?.status) {
      return NextResponse.json({ error: "Failed to cancel subscription" }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: user!.sub },
      data: { plan: null, period: null },
    });

    return NextResponse.json({ success: true, message: "Subscription cancelled" });
  } catch {
    return NextResponse.json({ error: "Failed to cancel" }, { status: 500 });
  }
}
