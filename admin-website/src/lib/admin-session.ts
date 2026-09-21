import "server-only";

import { cookies } from "next/headers";

import { backendUrl } from "./backend";

export type AdminUser = {
  id: string;
  email: string;
  displayName: string;
  role: "owner";
};

export async function getAdminSession(): Promise<AdminUser | null> {
  const cookieHeader = (await cookies()).toString();
  if (!cookieHeader) return null;

  try {
    const response = await fetch(backendUrl("/api/v1/admin/auth/me"), {
      headers: { cookie: cookieHeader },
      cache: "no-store",
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as { user?: AdminUser };
    return payload.user ?? null;
  } catch {
    return null;
  }
}
