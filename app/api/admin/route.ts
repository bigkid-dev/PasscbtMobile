import { NextResponse } from "next/server";

export async function GET() {
  const data = { message: "welcome" };

  return NextResponse.json(data);
}
