import { cookies } from "next/headers";
import { TestimonialsManagement, type AdminTestimonialsContent } from "@/components/admin/content/testimonials-management";
import { backendUrl } from "@/lib/backend";

export default async function TestimonialsPage() {
  let content: AdminTestimonialsContent | null = null; let error = "";
  try {
    const response = await fetch(backendUrl("/api/v1/admin/content/testimonials"), { headers: { cookie: (await cookies()).toString() }, cache: "no-store" });
    if (!response.ok) throw new Error();
    content = ((await response.json()) as { content: AdminTestimonialsContent }).content;
  } catch { error = "Testimonials could not be loaded. Refresh the page to try again."; }
  return <TestimonialsManagement initialContent={content} initialError={error} />;
}
