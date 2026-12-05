import jwt from "jsonwebtoken";
import { parse } from "cookie";

const JWT_SECRET = process.env.AUTH_SECRET || "fallback_secret_do_not_use_in_prod";
export const AUTH_COOKIE_NAME = "auth_token";
export const AFFILIATE_COOKIE_NAME = "affiliate_token";

export function signJwt(payload: string | object | Buffer) {
    return jwt.sign(payload, JWT_SECRET, { expiresIn: "7d" });
}

export function verifyJwt(token: string) {
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (error) {
        return null;
    }
}

export function getSession(req: Request) {
    const cookieHeader = req.headers.get("cookie");
    if (!cookieHeader) return null;

    const cookies = parse(cookieHeader);
    const token = cookies[AUTH_COOKIE_NAME];

    if (!token) return null;

    return verifyJwt(token);
}
