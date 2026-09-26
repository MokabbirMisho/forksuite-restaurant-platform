import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CartProvider } from "@/components/storefront/cart-provider";
import { StorefrontHeader } from "@/components/storefront/storefront-header";
import { locales } from "@/config/restaurant";
import { getNewsTickerData } from "@/data/news-ticker";
import { getHeaderData } from "@/data/header";
import { getContactData } from "@/data/contact";
import { getRestaurantSettings } from "@/data/restaurant-settings";
import { getDictionary, isLocale } from "@/lib/i18n";

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};

  const settings = await getRestaurantSettings();
  return { title: settings.name + " — " + settings.tagline[locale], description: settings.tagline[locale] };
}

export default async function StorefrontLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale: localeParam } = await params;
  if (!isLocale(localeParam)) notFound();

  const dictionary = getDictionary(localeParam);
  const [tickerMessages, headerSettings, contactSettings, restaurantSettings] = await Promise.all([getNewsTickerData(), getHeaderData(), getContactData(), getRestaurantSettings()]);
  if (!restaurantSettings.enabledLocales.includes(localeParam)) notFound();
  const publicAddress = `${contactSettings.contact.street}, ${contactSettings.contact.postalCode} ${contactSettings.contact.city}`;

  return (
    <CartProvider dictionary={dictionary} locale={localeParam} restaurantSettings={restaurantSettings}>
      <div className="min-h-screen bg-ivory text-ink" style={{ "--color-ember": restaurantSettings.theme.primaryColor, "--color-olive": restaurantSettings.theme.accentColor, "--color-ink": restaurantSettings.theme.inkColor, "--color-ivory": restaurantSettings.theme.backgroundColor } as React.CSSProperties}>
        <StorefrontHeader dictionary={dictionary} headerSettings={headerSettings} locale={localeParam} tickerMessages={tickerMessages} />
        <div className="storefront-route-transition">{children}</div>
        <footer className="border-t border-ink/10 bg-ink text-ivory">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-3">
                <span className="restaurant-mark restaurant-mark-light" aria-hidden="true">E</span>
                <span className="text-xl font-bold">{contactSettings.restaurantName}</span>
              </div>
              <p className="mt-4 text-sm text-ivory/55">{restaurantSettings.tagline[localeParam] || restaurantSettings.tagline.de}</p>
            </div>
            <div className="text-sm leading-7 text-ivory/65">
              <p className="font-bold text-ivory">{dictionary.contact}</p>
              <p className="mt-2">{publicAddress}</p>
              <p>{contactSettings.contact.phone}</p>
              <p>{contactSettings.contact.email}</p>
            </div>
            <div className="text-sm leading-7 text-ivory/65 md:text-right">
              <p className="font-bold text-ivory">{dictionary.demoTitle}</p>
              <p className="mt-2">{dictionary.legal}</p>
              <p className="mt-5 text-xs text-ivory/35">{dictionary.poweredBy}</p>
            </div>
          </div>
        </footer>
      </div>
    </CartProvider>
  );
}
