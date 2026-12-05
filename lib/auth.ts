// auth.ts - Fix the accessFromRefresh function

import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

export const ACCESS_TTL_SECONDS = 60 * 60 * 15;
export const REFRESH_TTL_SECONDS = 60 * 60 * 24 * 14;

export function signAccessToken(userId: string) {
  const secret = process.env.JWT_SECRET!;
  return jwt.sign({ userId }, secret, { expiresIn: ACCESS_TTL_SECONDS });
}

export function verifyAccessToken(token: string) {
  const secret = process.env.JWT_SECRET!;
  return jwt.verify(token, secret) as {
    userId: string;
    iat: number;
    exp: number;
  };
}

export function newRefreshToken() {
  return crypto.randomUUID() + crypto.randomUUID();
}

export async function hashRefreshToken(token: string) {
  return bcrypt.hash(token, 10);
}

export async function compareRefreshToken(token: string, hash: string) {
  return bcrypt.compare(token, hash);
}

export async function accessFromRefresh(refreshToken: string) {
  const secret = process.env.JWT_SECRET!;

  try {
    const decoded = jwt.verify(refreshToken, secret) as { userId: string };
    const newAccessToken = signAccessToken(decoded.userId);

    return {
      accessToken: newAccessToken,
      verified: true,
      userId: decoded.userId,
    };
  } catch (error) {
    return { verified: false, accessToken: null, userId: null };
  }
}

export const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

export function decodeAccessToken(token: string) {
  const secret = process.env.JWT_SECRET!;
  try {
    return jwt.verify(token, secret) as {
      userId: string;
      iat: number;
      exp: number;
    };
  } catch {
    return null;
  }
}
