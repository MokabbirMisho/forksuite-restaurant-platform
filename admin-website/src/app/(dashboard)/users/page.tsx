import { cookies } from "next/headers";

import { UsersManagement, type AdminUserListItem } from "@/components/admin/users/users-management";
import { backendUrl } from "@/lib/backend";

export default async function UsersPage() {
  let users: AdminUserListItem[] = [];
  let currentUserId = "";
  let error = "";
  try {
    const response = await fetch(backendUrl("/api/v1/admin/users"), {
      headers: { cookie: (await cookies()).toString() },
      cache: "no-store",
    });
    if (!response.ok) throw new Error();
    const payload = (await response.json()) as { users: AdminUserListItem[]; currentUserId: string };
    users = payload.users;
    currentUserId = payload.currentUserId;
  } catch {
    error = "Administrator accounts could not be loaded. Refresh the page to try again.";
  }
  return <UsersManagement initialCurrentUserId={currentUserId} initialError={error} initialUsers={users} />;
}
