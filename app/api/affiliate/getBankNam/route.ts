import { NextResponse } from "next/server";


export async function POST(req: Request) {

  const {acctNo, bankCode} = await req.json()
  const res = await fetch(`https://api.paystack.co/bank/resolve?account_number=${acctNo}&bank_code=${bankCode}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
  });

  const data = await res.json();

  console.log(data);

  if (!data?.status) {
    return NextResponse.json(
      { error: "Paystack init failed", details: data },
      { status: 400 },
    );
  }

  return NextResponse.json(data, { status: 200 });
}
