// proxy.ts - Fix the redirect logic
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { verify } from "@/lib/transaction";
import {
  verifyAccessToken,
  signAccessToken,
  hashRefreshToken,
  ACCESS_TTL_SECONDS,
  cookieOptions,
} from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const PUBLIC_ROUTES = [
  "/",
  "/login-student",
  "/pricing",
  "/register-student",
  "/verify",
  "/sign-up",
  "/demo",
  "/demo/*",
  "/partner/*",
  "/about-us",
];

// Routes that should NEVER redirect to login (API routes)
const NO_REDIRECT_ROUTES = [
  "/api/witty-auth/check",
  "/api/witty-auth/refresh",
  "/api/witty-auth/login",
  "/api/witty-auth/register",
  "/api/paystack",
  "/login-student",
  "/api/auth/login",
  "/api/auth/signup",
  "/api/auth/logout",
  "/api/notes",
  "/api/exam-mock",
  "/api/exam-mock/time-exam",
  "/api/affiliate/banks",
  "/partner",
  "/api/affiliate/getBankNam",
  "/api/affiliate/signup",
  "/api/affiliate/validate-coupon",
  "/api/email/signup",
  "/api/email/save-email",
  "/api/email/after-exam",
  "/take-exam/cmndaxkbe0000pd4bpf1w3rj3/predicted-exam",

  "/take-exam/cmndcyqkv002cpd4bfyaga29j/predicted-exam",

  "/take-exam/cmndd0iqj003hpd4bn33a0w4q/predicted-exam",

  "/take-exam/cmndd3s2m004mpd4bni2sgcd5/predicted-exam",

  "/take-exam/cmndddf5g005rpd4bgobguv2a/predicted-exam",

  "/take-exam/cmnddjuko006wpd4b2badedxv/predicted-exam",

  "/take-exam/cmnddoidk0081pd4bf09knb9m/predicted-exam",

  "/take-exam/cmnddse250096pd4bti0uoogn/predicted-exam",

  "/take-exam/cmnddyct600afpd4bhp6jokkt/predicted-exam",
  "/take-exam/cmnde66bn00c4pd4bwh969tee/predicted-exam",

  "/take-exam/cmndeajme00czpd4bqbj2x1r5/predicted-exam",
  "/take-exam/cmndeigm000e4pd4br2sadfw7/predicted-exam",

  // Add other API routes that handle auth

  "/solutions/cmndaxkbe0000pd4bpf1w3rj3/prediction",

  "/solutions/cmndcyqkv002cpd4bfyaga29j/prediction",

  "/solutions/cmndd0iqj003hpd4bn33a0w4q/prediction",

  "/solutions/cmndd3s2m004mpd4bni2sgcd5/prediction",

  "/solutions/cmndddf5g005rpd4bgobguv2a/prediction",

  "/solutions/cmnddjuko006wpd4b2badedxv/prediction",

  "/solutions/cmnddoidk0081pd4bf09knb9m/prediction",

  "/solutions/cmnddse250096pd4bti0uoogn/prediction",

  "/solutions/cmnddyct600afpd4bhp6jokkt/prediction",
  "/solutions/cmnde66bn00c4pd4bwh969tee/prediction",

  "/solutions/cmndeajme00czpd4bqbj2x1r5/prediction",
  "/solutions/cmndeigm000e4pd4br2sadfw7/prediction",
];

const ADMIN_ROUTES = ["/admin/uploads", "/admin/uploads/", "/admin/uploads/*"];

export async function proxy(req: NextRequest) {
  try {
    const { pathname } = req.nextUrl;
    const isProduction = process.env.NODE_ENV === "production";
    if (
      isProduction &&
      ADMIN_ROUTES.some((route) => {
        if (route.endsWith("/*")) {
          const baseRoute = route.slice(0, -2);
          return pathname.startsWith(baseRoute);
        }
        return pathname === route || pathname.startsWith(route);
      })
    ) {
      const url = req.nextUrl.clone();
      url.pathname = "/404";
      return NextResponse.rewrite(url);
    }

    if (
      pathname === "/login-student" ||
      pathname.startsWith("/login-student")
    ) {
      const response = NextResponse.next();

      return response;
    }

    // Special handling for sign-up
    if (pathname === "/sign-up" || pathname.startsWith("/sign-up/")) {
      const token = req.nextUrl.searchParams.get("t");
      const ok = token
        ? await verify(token, process.env.SIGNUP_TOKEN_SECRET!)
        : false;
      if (!ok) {
        const url = req.nextUrl.clone();
        url.pathname = "/pricing";
        url.search = "";
        return NextResponse.redirect(url);
      }
    }

    // Don't redirect API auth routes - let them handle 401 responses
    if (NO_REDIRECT_ROUTES.some((route) => pathname.startsWith(route))) {
      const response = NextResponse.next();
      // Still try to refresh tokens for API calls
      return response;
    }

    const access = req.cookies.get("auth_token")?.value;

    const isLoggedIn = Boolean(access);

    const isPublic = PUBLIC_ROUTES.some((route) =>
      route === "/"
        ? pathname === "/"
        : pathname === route || pathname.startsWith(route + "/"),
    );
    // Only redirect non-API, non-public pages when not logged in
    if (!isLoggedIn && !isPublic) {
      console.log("GOT HERE");
      const url = req.nextUrl.clone();
      url.pathname = "/login-student";
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }

    const response = NextResponse.next();

    return response;
  } catch (error) {
    console.log(error);
  }
}

// Helper function for token refresh

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)",
  ],
};
