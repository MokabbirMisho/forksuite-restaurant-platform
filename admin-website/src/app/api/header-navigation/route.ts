import { backendUrl } from "@/lib/backend";

async function forward(request: Request) {
  const upstream = await fetch(backendUrl("/api/v1/admin/content/header"), {
    method: request.method,
    headers: {
      cookie: request.headers.get("cookie") ?? "",
      "content-type": "application/json",
    },
    body: request.method === "PATCH" ? await request.text() : undefined,
    cache: "no-store",
  });
  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: { "content-type": "application/json" },
  });
}

export async function GET(request: Request) {
  return forward(request);
}

export async function PATCH(request: Request) {
  return forward(request);
}
