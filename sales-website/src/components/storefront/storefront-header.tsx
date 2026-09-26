"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import type { Locale } from "@/config/restaurant";
import type { PublicNewsTickerMessage } from "@/data/news-ticker";
import type { PublicHeaderSettings } from "@/data/header";
import type { Dictionary } from "@/lib/i18n";
import { useCart } from "./cart-provider";

export function StorefrontHeader({
  locale,
  dictionary,
  headerSettings,
  tickerMessages,
}: {
  locale: Locale;
  dictionary: Dictionary;
  headerSettings: PublicHeaderSettings;
  tickerMessages: PublicNewsTickerMessage[];
}) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [tickerIndex, setTickerIndex] = useState(0);
  const { itemCount, openCart } = useCart();
  const tenantMatch = pathname.match(/^\/([a-z0-9-]+)\/(?:de|en)(?=\/|$)/i);
  const tenantPrefix = tenantMatch ? `/${tenantMatch[1]}` : "";
  const germanHref = tenantPrefix ? `${tenantPrefix}/de` : pathname.replace(/^\/(de|en)/, "/de");
  const englishHref = tenantPrefix ? `${tenantPrefix}/en` : pathname.replace(/^\/(de|en)/, "/en");
  const base = `${tenantPrefix}/${locale}`;

  useEffect(() => {
    if (tickerMessages.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setTickerIndex((index) => (index + 1) % tickerMessages.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [tickerMessages]);

  const activeTickerMessage = tickerMessages.length ? tickerMessages[tickerIndex % tickerMessages.length] : undefined;

  const navigation = headerSettings.navigationItems.map((item) => ({
    ...item,
    label: item.label[locale] || item.label.de,
    href: localizeHeaderLink(item.url, locale, tenantPrefix),
    external: /^https?:\/\//i.test(item.url),
  }));

  return (
    <>
      <NewsTicker dictionaryStatus={dictionary.status} locale={locale} message={activeTickerMessage} />
      <header className="sticky top-0 z-40 border-b border-ink/10 bg-ivory/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <Link className="flex items-center gap-3" href={base} aria-label={headerSettings.displayName + " home"}>
            {headerSettings.logoUrl ? <span className="restaurant-logo-image" style={{ backgroundImage: `url(${headerSettings.logoUrl})` }} aria-hidden="true" /> : <span className="restaurant-mark" aria-hidden="true">{headerSettings.displayName.charAt(0).toUpperCase()}</span>}
            <span>
              <span className="block text-lg font-bold tracking-[-0.04em]">{headerSettings.displayName}</span>
              {headerSettings.locationLabel ? <span className="block text-[0.62rem] font-bold uppercase tracking-[0.16em] text-ink/45">{headerSettings.locationLabel}</span> : null}
            </span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-bold lg:flex" aria-label="Restaurant navigation">
            {navigation.filter((item) => item.showDesktop).map((item) => item.external ? (
              <a className="transition-colors hover:text-ember" href={item.href} key={item.key} rel="noreferrer" target="_blank">{item.label}</a>
            ) : (
              <Link className={"transition-colors hover:text-ember " + (pathname === item.href ? "text-ember" : "")} href={item.href} key={item.key}>{item.label}</Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {headerSettings.phoneShortcut.isVisible ? <a aria-label={`Call ${headerSettings.phoneShortcut.phone}`} className="hidden h-10 w-10 place-items-center rounded-full border border-ink/15 text-sm md:grid" href={`tel:${headerSettings.phoneShortcut.phone.replace(/\s+/g, "")}`}>☎</a> : null}
            {headerSettings.languageSwitcherVisible ? <div className="hidden rounded-full border border-ink/15 p-1 text-xs font-bold uppercase sm:flex" aria-label="Language">
              <Link
                className={"rounded-full px-2.5 py-1.5 transition-colors " + (locale === "de" ? "bg-ink !text-white" : "bg-transparent text-ink/60 hover:text-ink")}
                href={germanHref || "/de"}
                aria-label="Deutsch"
              >
                DE
              </Link>
              <Link
                className={"rounded-full px-2.5 py-1.5 transition-colors " + (locale === "en" ? "bg-ink !text-white" : "bg-transparent text-ink/60 hover:text-ink")}
                href={englishHref || "/en"}
                aria-label="English"
              >
                EN
              </Link>
            </div> : null}
            <button
              className="relative rounded-full border border-ink/15 px-4 py-2 text-sm font-bold hover:bg-white"
              onClick={openCart}
            >
              {dictionary.cart}
              {itemCount ? (
                <span className="ml-2 inline-grid min-h-5 min-w-5 place-items-center rounded-full bg-ember px-1 text-[0.65rem] text-white">
                  {itemCount}
                </span>
              ) : null}
            </button>
            {headerSettings.orderButton.isVisible ? <Link
              className="hidden rounded-full bg-ember px-5 py-2.5 text-sm font-bold text-white transition-transform hover:-translate-y-0.5 md:block"
              href={base + "/menu"}
            >
              {headerSettings.orderButton.label[locale] || headerSettings.orderButton.label.de}
            </Link> : null}
            <button
              className="grid h-10 w-10 place-items-center rounded-full border border-ink/15 text-lg lg:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
              aria-label={dictionary.toggleNavigation}
            >
              {menuOpen ? "×" : "≡"}
            </button>
          </div>
        </div>

        {menuOpen ? (
          <nav className="border-t border-ink/10 bg-ivory px-5 py-5 lg:hidden" id="mobile-navigation">
            <div className="mx-auto flex max-w-7xl flex-col gap-1">
              {navigation.filter((item) => item.showMobile).map((item) => item.external ? (
                <a className="rounded-xl px-4 py-3 text-base font-bold hover:bg-white" href={item.href} key={item.key} onClick={() => setMenuOpen(false)} rel="noreferrer" target="_blank">{item.label}</a>
              ) : (
                <Link className="rounded-xl px-4 py-3 text-base font-bold hover:bg-white" href={item.href} key={item.key} onClick={() => setMenuOpen(false)}>{item.label}</Link>
              ))}
              {headerSettings.phoneShortcut.isVisible ? <a className="rounded-xl px-4 py-3 text-base font-bold hover:bg-white" href={`tel:${headerSettings.phoneShortcut.phone.replace(/\s+/g, "")}`}>☎ {headerSettings.phoneShortcut.phone}</a> : null}
              {headerSettings.orderButton.isVisible ? <Link
                className="mt-2 rounded-xl bg-ember px-4 py-3 text-center font-bold text-white"
                href={base + "/menu"}
                onClick={() => setMenuOpen(false)}
              >
                {headerSettings.orderButton.label[locale] || headerSettings.orderButton.label.de}
              </Link> : null}
              {headerSettings.languageSwitcherVisible ? <div className="mt-2 grid grid-cols-2 gap-2 border-t border-ink/10 pt-4">
                <Link
                  className={"rounded-xl px-4 py-3 text-center text-sm font-bold " + (locale === "de" ? "bg-ink !text-white" : "bg-transparent text-ink")}
                  href={germanHref || "/de"}
                  onClick={() => setMenuOpen(false)}
                >
                  Deutsch
                </Link>
                <Link
                  className={"rounded-xl px-4 py-3 text-center text-sm font-bold " + (locale === "en" ? "bg-ink !text-white" : "bg-transparent text-ink")}
                  href={englishHref || "/en"}
                  onClick={() => setMenuOpen(false)}
                >
                  English
                </Link>
              </div> : null}
            </div>
          </nav>
        ) : null}
      </header>
    </>
  );
}

function localizeHeaderLink(url: string, locale: Locale, tenantPrefix = "") {
  if (/^https?:\/\//i.test(url) || url.startsWith(`/${locale}`) || /^\/(de|en)(\/|#|$)/.test(url)) return url;
  if (url === "/") return `${tenantPrefix}/${locale}`;
  if (url.startsWith("#")) return `${tenantPrefix}/${locale}${url}`;
  return `${tenantPrefix}/${locale}${url}`;
}

function NewsTicker({
  dictionaryStatus,
  locale,
  message,
}: {
  dictionaryStatus: string;
  locale: Locale;
  message?: PublicNewsTickerMessage;
}) {
  if (!message) {
    return (
      <div className="bg-ink px-5 py-2.5 text-center text-xs font-semibold text-ivory">
        <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#8fb087]" />
        {dictionaryStatus}
      </div>
    );
  }

  const copy = message.message[locale] || message.message.de;
  const isExternal = /^https?:\/\//i.test(message.linkUrl);
  const internalHref = message.linkUrl.startsWith("/de") || message.linkUrl.startsWith("/en")
    ? message.linkUrl
    : `/${locale}${message.linkUrl === "/" ? "" : message.linkUrl}`;
  const content = <><span className="mr-2 inline-block h-2 w-2 rounded-full bg-current opacity-70" />{copy}{message.linkUrl ? <span className="ml-2" aria-hidden="true">→</span> : null}</>;

  return (
    <div className="px-5 py-2.5 text-center text-xs font-semibold" style={{ backgroundColor: message.backgroundColor, color: message.textColor }}>
      {message.linkUrl ? isExternal ? (
        <a href={message.linkUrl} rel="noreferrer" target="_blank">{content}</a>
      ) : (
        <Link href={internalHref}>{content}</Link>
      ) : content}
    </div>
  );
}
