import { cookies } from "next/headers";

import { HeaderNavigationManagement, type AdminHeaderSettings } from "@/components/admin/content/header-navigation-management";
import { backendUrl } from "@/lib/backend";

export default async function HeaderNavigationPage() {
  let header: AdminHeaderSettings | null = null;
  let error = "";
  try {
    const response = await fetch(backendUrl("/api/v1/admin/content/header"), {
      headers: { cookie: (await cookies()).toString() },
      cache: "no-store",
    });
    if (!response.ok) throw new Error();
    header = ((await response.json()) as { header: AdminHeaderSettings }).header;
  } catch {
    error = "Header settings could not be loaded. Refresh the page to try again.";
  }
  return <HeaderNavigationManagement initialError={error} initialHeader={header} />;
}
