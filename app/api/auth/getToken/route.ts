import { NextResponse, NextRequest } from "next/server";

export async function GET(req: NextRequest) {
    const token = req.cookies.get("auth_token")?.value;

    if (!token) {
        return NextResponse.json({ message: "No token found" }, { status: 401 });
    }

    // Return the token to the client (only for display or secure handling)
    return NextResponse.json({ token });
}