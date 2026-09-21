import { cookies } from "next/headers";

import { GalleryManagement, type AdminGalleryContent } from "@/components/admin/content/gallery-management";
import { backendUrl } from "@/lib/backend";

export default async function GalleryPage() {
  let content: AdminGalleryContent | null = null;
  let error = "";
  try {
    const response = await fetch(backendUrl("/api/v1/admin/content/gallery"), {
      headers: { cookie: (await cookies()).toString() },
      cache: "no-store",
    });
    if (!response.ok) throw new Error();
    content = ((await response.json()) as { content: AdminGalleryContent }).content;
  } catch {
    error = "Gallery content could not be loaded. Refresh the page to try again.";
  }
  return <GalleryManagement initialContent={content} initialError={error} />;
}
