import "server-only";

import { z } from "zod";
import { withTenant } from "./tenant";

const localizedLabelSchema = z.object({ de: z.string(), en: z.string() });
const headerResponseSchema = z.object({
  displayName: z.string(),
  logoUrl: z.string(),
  locationLabel: z.string(),
  navigationItems: z.array(z.object({
    key: z.string(),
    label: localizedLabelSchema,
    url: z.string(),
    showDesktop: z.boolean(),
    showMobile: z.boolean(),
  })),
  orderButton: z.object({ label: localizedLabelSchema, isVisible: z.boolean() }),
  languageSwitcherVisible: z.boolean(),
  phoneShortcut: z.object({ isVisible: z.boolean(), phone: z.string() }),
});

export type PublicHeaderSettings = z.infer<typeof headerResponseSchema>;

const fallback: PublicHeaderSettings = {
  displayName: "Ember & Oak",
  logoUrl: "",
  locationLabel: "Berlin",
  navigationItems: [
    { key: "home", label: { de: "Startseite", en: "Home" }, url: "/", showDesktop: true, showMobile: true },
    { key: "menu", label: { de: "Speisekarte", en: "Menu" }, url: "/menu", showDesktop: true, showMobile: true },
    { key: "about", label: { de: "Über uns", en: "About" }, url: "#about", showDesktop: true, showMobile: true },
    { key: "contact", label: { de: "Kontakt", en: "Contact" }, url: "#contact", showDesktop: true, showMobile: true },
  ],
  orderButton: { label: { de: "Jetzt bestellen", en: "Order now" }, isVisible: true },
  languageSwitcherVisible: true,
  phoneShortcut: { isVisible: false, phone: "" },
};

export async function getHeaderData(): Promise<PublicHeaderSettings> {
  const backendUrl = process.env.BACKEND_API_URL ?? "http://127.0.0.1:4000";
  try {
    const response = await fetch(await withTenant(`${backendUrl}/api/v1/content/header`), { cache: "no-store" });
    if (!response.ok) return fallback;
    return headerResponseSchema.parse(await response.json());
  } catch {
    // Header content has a safe template fallback so ordering stays accessible.
    return fallback;
  }
}
