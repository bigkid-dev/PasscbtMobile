const SECRET = process.env.PAYSTACK_SECRET_KEY!;
const BASE = "https://api.paystack.co";

function headers() {
  return {
    Authorization: `Bearer ${SECRET}`,
    "Content-Type": "application/json",
  };
}

export async function initializeTransaction(params: {
  email: string;
  amount: number;
  callbackUrl?: string;
  metadata?: Record<string, unknown>;
  plan?: string;
  split?: unknown;
}) {
  const res = await fetch(`${BASE}/transaction/initialize`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      email: params.email,
      amount: params.amount,
      callback_url: params.callbackUrl ?? process.env.PAYSTACK_CALLBACK_URL,
      metadata: params.metadata ?? {},
      ...(params.plan ? { plan: params.plan } : {}),
      ...(params.split ? { split: params.split } : {}),
    }),
  });
  return res.json();
}

export async function verifyTransaction(reference: string) {
  const res = await fetch(`${BASE}/transaction/verify/${reference}`, {
    headers: headers(),
  });
  return res.json();
}

export async function getCustomerSubscriptions(email: string) {
  const res = await fetch(`${BASE}/subscription?customer=${encodeURIComponent(email)}`, {
    headers: headers(),
  });
  return res.json();
}

export async function cancelSubscription(params: { code: string; token: string }) {
  const res = await fetch(`${BASE}/subscription/disable`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ code: params.code, token: params.token }),
  });
  return res.json();
}

export function verifyWebhookSignature(rawBody: string, signature: string): boolean {
  const crypto = require("crypto");
  const hash = crypto.createHmac("sha512", SECRET).update(rawBody).digest("hex");
  return hash === signature;
}

// Single plan — ₦1,000/month recurring
// Create this plan once in your Paystack dashboard:
//   Name: PassCBT Monthly
//   Interval: monthly
//   Amount: 100000 (kobo)
// Then paste the plan code in your .env

export const MONTHLY_PLAN_CODE = process.env.PAYSTACK_MONTHLY_PLAN_CODE ?? "";
export const MONTHLY_AMOUNT_KOBO = 100000; // ₦1,000 in kobo
