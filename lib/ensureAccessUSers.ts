// lib/ensureAccessUsers.ts (fix the filename typo)
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import {
  signAccessToken,
  hashRefreshToken,
  cookieOptions,
  ACCESS_TTL_SECONDS,
} from "@/lib/auth";
import { verifyAccessToken, decodeAccessToken } from "@/lib/auth";
import { encrypt, decrypt } from "@/lib/encryption"; 
export async function ensureAccessUser() {
  const store = await cookies();
  
  // Check access token first
  const access = store.get("access_token")?.value ?? null;
  if (access) {
    try {
      const payload = verifyAccessToken(access);
      const encryptedUserId = encrypt(payload.userId); 
      return { 
        userId: encryptedUserId, 
        refreshed: false, 
        newAccess: null,
        rawUserId: payload.userId
      };
    } catch (err) {
      // Access token expired, will try refresh
    }
  }

  // Try refresh token
  const refresh = store.get("refresh_token")?.value ?? null;
  if (!refresh) return { userId: null, refreshed: false, newAccess: null };

  const refreshHash = await hashRefreshToken(refresh);
  const session = await prisma.session.findFirst({
    where: {
      refreshHash,
      expiresAt: { gt: new Date() },
    },
    select: { userId: true },
  });

  if (!session?.userId) return { userId: null, refreshed: false, newAccess: null };

  const newAccess = signAccessToken(session.userId);
  const encryptedUserId = encrypt(session.userId); 

  return { 
    userId: encryptedUserId, 
    refreshed: true, 
    newAccess,
    rawUserId: session.userId 
  };
}