import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { signJwt, AUTH_COOKIE_NAME } from "@/lib/auth-helpers";
import { getDeviceInfo } from "@/lib/fingerprint";

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { email, password } = body;

        if (!email || !password) {
            return NextResponse.json(
                { message: "Email and password are required" },
                { status: 400 }
            );
        }

        const user = await prisma.user.findUnique({
            where: { email },
        });

        if (!user || !user.password) {
            return NextResponse.json(
                { message: "Invalid email or password" },
                { status: 401 }
            );
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return NextResponse.json(
                { message: "Invalid email or password" },
                { status: 401 }
            );
        }

        // Get device information
        const deviceInfo = await getDeviceInfo(req);
        
        // Check if this device is already registered
        const existingDevice = await prisma.device.findFirst({
            where: {
                userId: user.id,
                fingerprint: deviceInfo.fingerprint
            }
        });

        const MAX_DEVICES = 5; // You can make this configurable per user later

        // if (existingDevice) {
        //     // Device exists - update last active
        //     await prisma.device.update({
        //         where: { id: existingDevice.id },
        //         data: {
        //             lastActive: new Date(),
        //             lastIp: deviceInfo.ip,
        //         }
        //     });
        // } else {
        //     // New device - check device limit
        //     const activeDevicesCount = await prisma.device.count({
        //         where: {
        //             userId: user.id,
        //             isActive: true
        //         }
        //     });

        //     if (activeDevicesCount > MAX_DEVICES) {
        //         // Option 1: Block login (recommended for your use case)
        //         return NextResponse.json(
        //             { 
        //                 message: "Device limit exceeded. Maximum 2 devices allowed per account.",
        //                 error: "DEVICE_LIMIT_EXCEEDED",
        //                 maxDevices: MAX_DEVICES,
        //                 currentDevices: activeDevicesCount
        //             },
        //             { status: 403 }
        //         );
        //     }

        //     // Create new device
        //     await prisma.device.create({
        //         data: {
        //             fingerprint: deviceInfo.fingerprint,
        //             name: deviceInfo.name,
        //             lastIp: deviceInfo.ip,
        //             userId: user.id
        //         }
        //     });
        // }

        // Generate JWT (your existing auth)
        const token = signJwt({ sub: user.id, email: user.email });

        // Create response
        const response = NextResponse.json(
            { 
                message: "Login successful", 
                user: { 
                    id: user.id, 
                    email: user.email, 
                    firstName: user.firstName, 
                    lastName: user.lastName 
                }
            },
            { status: 200 }
        );

        // Set Cookie (your existing cookie setup)
        response.cookies.set({
            name: AUTH_COOKIE_NAME,
            value: token,
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            path: "/",
            maxAge: 60 * 60 * 24 * 7, // 7 days
        });

        return response;
    } catch (error) {
        console.error("Login error:", error);
        return NextResponse.json(
            { message: "Network error" },
            { status: 500 }
        );
    }
}