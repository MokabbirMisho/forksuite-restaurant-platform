import { backendUrl } from "@/lib/backend";

export async function POST(request: Request) {
  const upstream = await fetch(backendUrl("/api/v1/admin/auth/logout"), {
    method: "POST",
    headers: { cookie: request.headers.get("cookie") ?? "" },
    cache: "no-store",
  });
  const headers = new Headers();
  const sessionCookie = upstream.headers.get("set-cookie");
  if (sessionCookie) headers.set("set-cookie", sessionCookie);
  return new Response(null, { status: upstream.status, headers });
}
