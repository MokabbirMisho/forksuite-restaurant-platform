import { cookies } from "next/headers";
import { ContactManagement, type AdminContactSettings } from "@/components/admin/content/contact-management";
import { backendUrl } from "@/lib/backend";

export default async function ContactPage() {
  let settings: AdminContactSettings | null = null; let error = "";
  try {
    const response = await fetch(backendUrl("/api/v1/admin/contact-settings"), { headers: { cookie: (await cookies()).toString() }, cache: "no-store" });
    if (!response.ok) throw new Error();
    settings = ((await response.json()) as { settings: AdminContactSettings }).settings;
  } catch { error = "Contact settings could not be loaded. Refresh the page to try again."; }
  return <ContactManagement initialError={error} initialSettings={settings} />;
}
