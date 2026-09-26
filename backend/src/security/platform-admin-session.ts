import { createHash, randomBytes } from "node:crypto";

export const PLATFORM_ADMIN_SESSION_COOKIE = "forksuite_platform_admin_session";
export function createPlatformAdminSessionToken() { return randomBytes(32).toString("base64url"); }
export function hashPlatformAdminSessionToken(token: string) { return createHash("sha256").update(token).digest("hex"); }
export function serializePlatformAdminSessionCookie(token: string, maxAgeSeconds: number) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${PLATFORM_ADMIN_SESSION_COOKIE}=${encodeURIComponent(token)}; HttpOnly; Path=/; Max-Age=${maxAgeSeconds}; SameSite=Strict${secure}`;
}
export function clearPlatformAdminSessionCookie() {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${PLATFORM_ADMIN_SESSION_COOKIE}=; HttpOnly; Path=/; Max-Age=0; SameSite=Strict${secure}`;
}
