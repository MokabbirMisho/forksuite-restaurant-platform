import { backendUrl } from "@/lib/backend";

export async function GET(request: Request) {
  const upstream = await fetch(backendUrl("/api/v1/admin/content/news-ticker"), {
    headers: { cookie: request.headers.get("cookie") ?? "" },
    cache: "no-store",
  });
  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: { "content-type": "application/json" },
  });
}

export async function POST(request: Request) {
  const upstream = await fetch(backendUrl("/api/v1/admin/content/news-ticker"), {
    method: "POST",
    headers: {
      cookie: request.headers.get("cookie") ?? "",
      "content-type": "application/json",
    },
    body: await request.text(),
    cache: "no-store",
  });
  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: { "content-type": "application/json" },
  });
}
