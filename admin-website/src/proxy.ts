import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const match = request.nextUrl.pathname.match(/^\/([a-z0-9-]+)\/(login|dashboard|orders|menu|customers|settings|users)(?:\/)?$/);
  if (!match) return NextResponse.next();
  const response = NextResponse.redirect(new URL(`/${match[2] === "dashboard" ? "" : match[2]}`, request.url));
  response.cookies.set("forksuite_restaurant_slug", match[1], { path: "/", sameSite: "lax" });
  return response;
}

export const config = { matcher: ["/:path*"] };
