import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const hasSession = Boolean(request.cookies.get("forksuite_platform_admin_session")?.value);
  if (request.nextUrl.pathname === "/login" && hasSession) return NextResponse.redirect(new URL("/", request.url));
  if (request.nextUrl.pathname !== "/login" && !hasSession) return NextResponse.redirect(new URL("/login", request.url));
  return NextResponse.next();
}

export const config = { matcher: ["/", "/login", "/restaurants", "/subscriptions", "/plans", "/onboarding", "/activity", "/admins"] };
