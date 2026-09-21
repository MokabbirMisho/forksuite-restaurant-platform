import { backendUrl } from "@/lib/backend";

export async function POST(request: Request) {
  const contentType = request.headers.get("content-type") ?? "";
  const isNativeFormSubmission = contentType.includes("application/x-www-form-urlencoded")
    || contentType.includes("multipart/form-data");
  let body: string;

  if (isNativeFormSubmission) {
    const formData = await request.formData();
    body = JSON.stringify({
      email: formData.get("email"),
      password: formData.get("password"),
      remember: formData.get("remember") === "on",
    });
  } else {
    body = await request.text();
  }

  const upstream = await fetch(backendUrl("/api/v1/admin/auth/login"), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
    cache: "no-store",
  });
  const responseBody = await upstream.text();
  const headers = new Headers();
  const sessionCookie = upstream.headers.get("set-cookie");
  if (sessionCookie) headers.set("set-cookie", sessionCookie);

  if (isNativeFormSubmission) {
    const redirectUrl = new URL(upstream.ok ? "/" : "/login", request.url);
    if (!upstream.ok) redirectUrl.searchParams.set("error", "invalid_credentials");
    headers.set("location", redirectUrl.toString());
    return new Response(null, { status: 303, headers });
  }

  headers.set("content-type", "application/json");
  return new Response(responseBody, { status: upstream.status, headers });
}
