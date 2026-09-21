import { backendUrl } from "@/lib/backend";

export async function GET(request: Request, { params }: { params: Promise<{ customerRef: string }> }) {
  const { customerRef } = await params;
  const upstream = await fetch(backendUrl(`/api/v1/admin/customers/${encodeURIComponent(customerRef)}`), {
    headers: { cookie: request.headers.get("cookie") ?? "" },
    cache: "no-store",
  });
  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: { "content-type": "application/json" },
  });
}
