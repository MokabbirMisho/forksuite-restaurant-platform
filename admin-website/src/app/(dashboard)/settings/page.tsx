import { cookies } from "next/headers";
import { GeneralSettingsManagement, type AdminGeneralSettings } from "@/components/admin/settings/general-settings-management";
import { backendUrl } from "@/lib/backend";

export default async function GeneralSettingsPage() {
  let settings: AdminGeneralSettings | null = null; let error = "";
  try { const response = await fetch(backendUrl("/api/v1/admin/general-settings"), { headers: { cookie: (await cookies()).toString() }, cache: "no-store" }); if (!response.ok) throw new Error(); settings = ((await response.json()) as { settings: AdminGeneralSettings }).settings; } catch { error = "General settings could not be loaded. Refresh the page to try again."; }
  return <GeneralSettingsManagement initialError={error} initialSettings={settings} />;
}
