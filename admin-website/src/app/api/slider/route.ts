import { backendUrl } from "@/lib/backend";

export async function GET(request: Request) {
  const upstream = await fetch(backendUrl("/api/v1/admin/content/slider"), {
    headers: { cookie: request.headers.get("cookie") ?? "" },
    cache: "no-store",
  });
  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: { "content-type": "application/json" },
  });
}
