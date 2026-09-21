import { backendUrl } from "@/lib/backend";

export async function GET(request: Request) {
  const sourceUrl = new URL(request.url);
  const targetUrl = new URL(backendUrl("/api/v1/admin/customers"));
  targetUrl.search = sourceUrl.search;
  const upstream = await fetch(targetUrl, {
    headers: { cookie: request.headers.get("cookie") ?? "" },
    cache: "no-store",
  });
  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: { "content-type": "application/json" },
  });
}
