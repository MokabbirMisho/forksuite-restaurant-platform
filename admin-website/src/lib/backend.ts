import "server-only";

export function backendUrl(path: string) {
  const origin = process.env.BACKEND_API_URL ?? "http://127.0.0.1:4000";
  return new URL(path, origin).toString();
}
