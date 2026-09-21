import { backendUrl } from "@/lib/backend";

async function forward(request: Request, segments: string[]) {
  const upstream = await fetch(
    backendUrl(`/api/v1/admin/users/${segments.map(encodeURIComponent).join("/")}`),
    {
      method: request.method,
      headers: {
        cookie: request.headers.get("cookie") ?? "",
        "content-type": "application/json",
      },
      body: request.method === "PATCH" ? await request.text() : undefined,
      cache: "no-store",
    },
  );
  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: { "content-type": "application/json" },
  });
}

export async function PATCH(request: Request, { params }: { params: Promise<{ segments: string[] }> }) {
  return forward(request, (await params).segments);
}

export async function POST(request: Request, { params }: { params: Promise<{ segments: string[] }> }) {
  return forward(request, (await params).segments);
}
