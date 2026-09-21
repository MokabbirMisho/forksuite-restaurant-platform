import { cookies } from "next/headers";

import { AboutUsManagement, type AdminAboutContent } from "@/components/admin/content/about-us-management";
import { backendUrl } from "@/lib/backend";

export default async function AboutUsPage() {
  let content: AdminAboutContent | null = null;
  let error = "";
  try {
    const response = await fetch(backendUrl("/api/v1/admin/content/about"), {
      headers: { cookie: (await cookies()).toString() },
      cache: "no-store",
    });
    if (!response.ok) throw new Error();
    content = ((await response.json()) as { content: AdminAboutContent }).content;
  } catch {
    error = "About Us content could not be loaded. Refresh the page to try again.";
  }
  return <AboutUsManagement initialContent={content} initialError={error} />;
}
