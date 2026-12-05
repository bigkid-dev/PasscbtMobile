import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { email, plan, period, isCoupon, coupon } = await req.json();
    console.log("email", email, isCoupon, period, coupon);

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    // Get base amount based on plan (amounts should be in kobo)
    let baseAmount = 0;
    if (plan === "utme") {
      baseAmount = Number(process.env.PAYWALL_UTME_AMOUNT) || 300000; // Default ₦5,000
    } else {
      baseAmount = Number(process.env.PAYWALL_AMOUNT_TWO_KOBO) || 800000; // Default ₦8,000
    }
    
    let finalAmount = baseAmount;
    if (period === "annual") {
      finalAmount = baseAmount + 300000; // Example: add ₦3,000
    }

    // Apply coupon discount if applicable
    if (isCoupon && coupon) {
      const userCoupon = await prisma.affiliate.findFirst({
        where: { couponCode: coupon },
      });

      if (!userCoupon) {
        return NextResponse.json(
          { error: "Invalid coupon code" },
          { status: 400 },
        );
      }

      // Apply discount (e.g., ₦2,000 = 200000 kobo)
      finalAmount = Math.max(finalAmount - 200000, 0); // Ensure amount doesn't go negative

      const subaccountShare = 100000; // ₦1,000 in kobo
      
      // Validate that subaccount share doesn't exceed final amount
      if (subaccountShare > finalAmount) {
        return NextResponse.json(
          { error: "Subaccount share cannot exceed transaction amount" },
          { status: 400 },
        );
      }

      const paystackResponse = await fetch(
        "https://api.paystack.co/transaction/initialize",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            amount: finalAmount,
            callback_url: process.env.PAYSTACK_CALLBACK_URL,
            metadata: { 
              purpose: "signup_paywall",
              couponCode: coupon,
              affiliateId: userCoupon.id
            },
            split: {
              type: "flat",
              bearer_type: "account",
              subaccounts: [
                {
                  subaccount: userCoupon.subaccountCode,
                  share: subaccountShare, // Now correctly set to ₦1,000
                },
              ],
            },
          }),
        },
      );

      const paystackData = await paystackResponse.json();
      console.log("Paystack response:", paystackData);

      if (!paystackData?.status) {
        return NextResponse.json(
          { error: "Paystack init failed", details: paystackData },
          { status: 400 },
        );
      }

      // Create transaction record
      await prisma.transaction.create({
        data: {
          email,
          referenceId: paystackData.data.reference,
          type: "Withdraw",
          transactionId: userCoupon.id,
        },
      });

      return NextResponse.json({
        authorization_url: paystackData.data.authorization_url,
        reference: paystackData.data.reference,
        access_code: paystackData.data.access_code,
      });
    }

    // No coupon - regular payment
    const paystackResponse = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          amount: finalAmount,
          callback_url: process.env.PAYSTACK_CALLBACK_URL,
          metadata: {
            purpose: "signup_paywall",
            plan,
            period,
          },
        }),
      },
    );

    const paystackData = await paystackResponse.json();
    console.log("Paystack response:", paystackData);

    if (!paystackData?.status) {
      return NextResponse.json(
        { error: "Paystack init failed", details: paystackData },
        { status: 400 },
      );
    }

    // Create transaction record
    await prisma.transaction.create({
      data: {
        email,
        referenceId: paystackData.data.reference,
        type: "Subscribe",
      },
    });

    return NextResponse.json({
      authorization_url: paystackData.data.authorization_url,
      reference: paystackData.data.reference,
      access_code: paystackData.data.access_code,
    });
  } catch (error) {
    console.error("Payment initialization error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}