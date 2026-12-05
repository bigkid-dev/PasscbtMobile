import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
    const session = getSession(req);

    if (!session || typeof session === 'string') {
        return NextResponse.json({ user: null }, { status: 401 });
    }

    // Optional: Fetch fresh user data from DB if needed, or just return JWT payload
    // For now, let's fetch basic info to ensure user still exists
    try {
        const userId = (session.sub as string);
        const user = await prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, email: true, firstName: true, lastName: true, imageUrl: true }
        });

        if (!user) {
            return NextResponse.json({ user: null }, { status: 401 });
        }

        return NextResponse.json({ user });
    } catch (error) {
        return NextResponse.json({ user: null }, { status: 500 });
    }
}
