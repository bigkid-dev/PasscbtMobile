import { NextResponse } from "next/server";
import { AUTH_COOKIE_NAME } from "@/lib/auth-helpers";


export async function POST() {
  try {
    const response = NextResponse.json(
      { message: "Logged out successfully" },
      { status: 200 }
    );

    response.cookies.delete("auth_token"); // safer than maxAge: 0

    return response;
  } catch (error: any) {
    console.error("Logout API Error:", error);

    return NextResponse.json(
      {
        error: "Internal Server Error",
        message: error?.message || "Something went wrong",
      },
      { status: 500 }
    );
  }
}