import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const match = request.nextUrl.pathname.match(/^\/([a-z0-9-]+)\/(de|en)(\/.*)?$/);
  if (!match) return NextResponse.next();
  // Keep the tenant in the browser URL while rendering the existing locale route.
  // Updating the request cookie as well as the response cookie makes the slug
  // immediately available to server components during this same request.
  request.cookies.set("forksuite_restaurant_slug", match[1]);
  const response = NextResponse.rewrite(new URL(`/${match[2]}${match[3] ?? ""}`, request.url), { request });
  response.cookies.set("forksuite_restaurant_slug", match[1], { path: "/", sameSite: "lax" });
  return response;
}

export const config = { matcher: ["/:path*"] };
