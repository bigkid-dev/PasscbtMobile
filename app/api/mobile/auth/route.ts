import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import validator from "validator";
import { signJwt, AUTH_COOKIE_NAME, verifyJwt } from "@/lib/auth-helpers";
import { getDeviceInfo } from "@/lib/fingerprint";

// POST /api/mobile/auth  { action: "login" | "register" | "me" | "logout" }
export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { action } = body;

  if (action === "register") return handleRegister(req, body);
  if (action === "login") return handleLogin(req, body);
  if (action === "logout") return handleLogout();

  return NextResponse.json({ error: "Invalid action" }, { status: 400 });
}

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7)
    : req.cookies.get("auth_token")?.value;

  if (!token) return NextResponse.json({ user: null }, { status: 401 });

  const payload = verifyJwt(token);
  if (!payload || typeof payload !== "object" || !("sub" in payload)) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: payload.sub as string },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        imageUrl: true,
        hasOnboarded: true,
        plan: true,
        period: true,
        totalStudyMinutes: true,
        subjects: { select: { id: true, name: true, code: true } },
      },
    });
    if (!user) return NextResponse.json({ user: null }, { status: 401 });
    return NextResponse.json({ user });
  } catch {
    return NextResponse.json({ user: null }, { status: 500 });
  }
}

async function handleRegister(req: NextRequest, body: Record<string, unknown>) {
  const { email, password, firstName, lastName, phone, plan, period } = body as Record<string, string>;

  if (!email || !validator.isEmail(email)) {
    return NextResponse.json({ message: "Invalid email" }, { status: 400 });
  }
  if (!password || password.length < 8) {
    return NextResponse.json({ message: "Password must be at least 8 characters" }, { status: 400 });
  }
  if (!firstName || !lastName) {
    return NextResponse.json({ message: "First and last name are required" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json({ message: "User already exists" }, { status: 400 });
  }

  const hashedPassword = await bcrypt.hash(password, 12);
  const deviceInfo = await getDeviceInfo(req);

  const newUser = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { email, firstName, lastName, phoneNumber: phone, password: hashedPassword, plan, period },
    });
    await tx.device.create({
      data: { fingerprint: deviceInfo.fingerprint, name: deviceInfo.name, lastIp: deviceInfo.ip, userId: user.id },
    });
    return user;
  });

  const token = signJwt({ sub: newUser.id, email: newUser.email });
  const res = NextResponse.json(
    { message: "User created", user: { id: newUser.id, email: newUser.email, firstName, lastName }, token },
    { status: 201 }
  );
  res.cookies.set({ name: AUTH_COOKIE_NAME, value: token, httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}

async function handleLogin(req: NextRequest, body: Record<string, unknown>) {
  const { email, password } = body as Record<string, string>;

  if (!email || !password) {
    return NextResponse.json({ message: "Email and password are required" }, { status: 400 });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.password) {
    return NextResponse.json({ message: "Invalid email or password" }, { status: 401 });
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    return NextResponse.json({ message: "Invalid email or password" }, { status: 401 });
  }

  const token = signJwt({ sub: user.id, email: user.email });
  const res = NextResponse.json({
    message: "Login successful",
    user: { id: user.id, email: user.email, firstName: user.firstName, lastName: user.lastName, plan: user.plan, hasOnboarded: user.hasOnboarded },
    token,
  });
  res.cookies.set({ name: AUTH_COOKIE_NAME, value: token, httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: 60 * 60 * 24 * 7 });
  return res;
}

function handleLogout() {
  const res = NextResponse.json({ message: "Logged out" });
  res.cookies.set({ name: AUTH_COOKIE_NAME, value: "", maxAge: 0, path: "/" });
  return res;
}
