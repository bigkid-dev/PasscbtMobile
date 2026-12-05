// lib/currentUser.ts
import { cookies } from "next/headers";
import { verifyAccessToken } from "@/lib/auth"; // you create this (see below)
import { verifyJwt } from "./auth-helpers";

export async function getAccessTokenFromCookies() {
  const token = (await cookies()).get("auth_token");

  return (await cookies()).get("auth_token")?.value ?? null;
}

export async function getCurrentUserId() {
  const token = await getAccessTokenFromCookies();
  if (!token) return null;

  console.log(token);
  const payload = verifyJwt(token);

  return payload?.sub as string;
}

export async function getCurrentUserIdFromToken() {
  const token = await getAccessTokenFromCookies();
  if (!token) return null;

  const payload = verifyAccessToken(token);

  return payload.userId as string;
}
