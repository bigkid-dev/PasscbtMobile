// app/api/affiliate/dashboard/route.ts
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    // Get affiliate ID from session/token (you'll need auth middleware)
    const affiliateId = "affiliate-id-from-session";

    const affiliate = await prisma.affiliate.findUnique({
      where: { id: affiliateId },
      include: {
        transactions: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (!affiliate) {
      return NextResponse.json(
        { error: "Affiliate not found" },
        { status: 404 },
      );
    }

    // Calculate statistics
    const transactions = affiliate.transactions;

    const totalEarnings = transactions
      .filter((t) => t.type === "Withdraw" && t.isPending === false)
      .reduce((sum, t) => sum + (t.amount || 0), 0);

    const pendingEarnings = transactions
      .filter((t) => t.type === "Withdraw" && t.isPending === true)
      .reduce((sum, t) => sum + (t.amount || 0), 0);

    const totalWithdrawn = transactions
      .filter((t) => t.type === "Withdraw" && t.isPending === false)
      .reduce((sum, t) => sum + (t.amount || 0), 0);

    // Get recent sales
    const recentSales = transactions
      .filter((t) => t.type === "Withdraw")
      .slice(0, 5)
      .map((t) => ({
        name: t.customerName || "Anonymous",
        amount: t.amount,
        date: t.createdAt,
        status: t.isPending,
      }));

    // Calculate quick stats
    const thisMonthSales = transactions.filter((t) => {
      const txDate = new Date(t.createdAt);
      const now = new Date();
      return (
        t.type === "Withdraw" &&
        txDate.getMonth() === now.getMonth() &&
        txDate.getFullYear() === now.getFullYear()
      );
    }).length;

    const avgSaleAmount = transactions
      .filter((t) => t.type === "Withdraw" && t.isPending === false)
      .reduce((sum, t, _, arr) => sum + (t.amount || 0) / arr.length, 0);

    return NextResponse.json({
      affiliate: {
        firstName: affiliate.firstName,
        lastName: affiliate.lastName,
        email: affiliate.email,
        acctBalance: affiliate.acctBalance || 0,
        sales: affiliate.sales || 0,
        couponCode: affiliate.couponCode,
        couponExpired: affiliate.couponExpired,
        acctNo: affiliate.acctNo,
        bankName: affiliate.bankName,
        acctName: affiliate.acctName,
        createdAt: affiliate.createdAt,
      },
      stats: {
        totalEarnings,
        pendingEarnings,
        totalWithdrawn,
      },
      recentSales,
      quickStats: {
        totalSales: affiliate.sales || 0,
        commissionRate: 20, // You can make this dynamic
        thisMonthSales,
        avgSaleAmount: Math.round(avgSaleAmount),
      },
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
