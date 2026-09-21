import { backendUrl } from "@/lib/backend";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ orderNumber: string }> },
) {
  const { orderNumber } = await params;
  const upstream = await fetch(
    backendUrl(`/api/v1/admin/orders/${encodeURIComponent(orderNumber)}/status`),
    {
      method: "PATCH",
      headers: {
        cookie: request.headers.get("cookie") ?? "",
        "content-type": "application/json",
      },
      body: await request.text(),
      cache: "no-store",
    },
  );
  return new Response(await upstream.text(), {
    status: upstream.status,
    headers: { "content-type": "application/json" },
  });
}
