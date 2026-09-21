import { cookies } from "next/headers";

import { SliderManagement, type AdminSlide, type AdminSliderSettings } from "@/components/admin/content/slider-management";
import { backendUrl } from "@/lib/backend";

export default async function SliderPage() {
  let settings: AdminSliderSettings | null = null;
  let slides: AdminSlide[] = [];
  let error = "";
  try {
    const response = await fetch(backendUrl("/api/v1/admin/content/slider"), {
      headers: { cookie: (await cookies()).toString() },
      cache: "no-store",
    });
    if (!response.ok) throw new Error();
    const payload = (await response.json()) as { settings: AdminSliderSettings; slides: AdminSlide[] };
    settings = payload.settings;
    slides = payload.slides;
  } catch {
    error = "Slider data could not be loaded. Refresh the page to try again.";
  }
  return <SliderManagement initialError={error} initialSettings={settings} initialSlides={slides} />;
}
