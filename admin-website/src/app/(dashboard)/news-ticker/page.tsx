import { cookies } from "next/headers";

import { NewsTickerManagement, type AdminNewsTickerMessage } from "@/components/admin/content/news-ticker-management";
import { backendUrl } from "@/lib/backend";

export default async function NewsTickerPage() {
  let messages: AdminNewsTickerMessage[] = [];
  let error = "";
  try {
    const response = await fetch(backendUrl("/api/v1/admin/content/news-ticker"), {
      headers: { cookie: (await cookies()).toString() },
      cache: "no-store",
    });
    if (!response.ok) throw new Error();
    const payload = (await response.json()) as { messages: AdminNewsTickerMessage[] };
    messages = payload.messages;
  } catch {
    error = "News ticker messages could not be loaded. Refresh the page to try again.";
  }
  return <NewsTickerManagement initialError={error} initialMessages={messages} />;
}
